import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRef } from 'react'
import { logout } from '@/features/auth/api/api'
import type { MyAccountFieldsFragment } from '@/gql/graphql'
import {
  changePassword,
  getMe,
  getMyAccount,
  requestPhoneChange,
  updateNotificationSettings,
  updateProfile,
  verifyPhoneChange,
  withdraw,
} from './api'
import { accountKeys, accountMutationKeys } from './keys'

type NotificationSettingKey = keyof MyAccountFieldsFragment['notificationSettings']

type NotificationSettingChange = {
  key: NotificationSettingKey
  isEnabled: boolean
}

function useMeQuery() {
  return useQuery({
    queryKey: accountKeys.me,
    queryFn: getMe,
  })
}

function useMyAccountQuery() {
  return useQuery({
    queryKey: accountKeys.myAccount,
    queryFn: getMyAccount,
  })
}

type NotificationSettings = MyAccountFieldsFragment['notificationSettings']

function applyNotificationSettingChanges(
  settings: NotificationSettings,
  changes: readonly NotificationSettingChange[],
) {
  return changes.reduce<NotificationSettings>(
    (applied, { key, isEnabled }) => ({ ...applied, [key]: isEnabled }),
    settings,
  )
}

// 명세상 보낸 값으로 전체를 덮어써 요청은 차례로 보내고, 서버가 확정한 값과 대기 중인 변경을 따로 관리
// 요청에는 확정값에 자기 변경만 더해 뒤 변경이 섞이지 않게 하고, 화면은 확정값에 대기 중인 변경을 모두 적용
function useUpdateNotificationSettingsMutation() {
  const queryClient = useQueryClient()
  const confirmedSettingsRef = useRef<NotificationSettings | null>(null)
  const pendingChangesRef = useRef<NotificationSettingChange[]>([])

  function showSettings(settings: NotificationSettings) {
    queryClient.setQueryData<MyAccountFieldsFragment>(accountKeys.myAccount, (account) =>
      account ? { ...account, notificationSettings: settings } : account,
    )
  }

  function showConfirmedWithPendingChanges() {
    const confirmedSettings = confirmedSettingsRef.current
    if (confirmedSettings) {
      showSettings(applyNotificationSettingChanges(confirmedSettings, pendingChangesRef.current))
    }
  }

  return useMutation({
    mutationKey: accountMutationKeys.notificationSettings,
    scope: { id: 'account-notification-settings' },
    mutationFn: ({ key, isEnabled }: NotificationSettingChange) => {
      const confirmedSettings = confirmedSettingsRef.current
      if (!confirmedSettings) {
        throw new Error('계정 설정 조회 전에는 알림 설정을 바꿀 수 없음')
      }
      // 입력 타입에 없는 필드가 섞이지 않도록 네 값만 골라 전송
      const { notifyResult, notifyScrap, notifyOperator, notifyMarketing } =
        applyNotificationSettingChanges(confirmedSettings, [{ key, isEnabled }])
      return updateNotificationSettings({
        notifyResult,
        notifyScrap,
        notifyOperator,
        notifyMarketing,
      })
    },
    onMutate: async (change) => {
      // 대기 중인 변경이 없을 때의 캐시가 서버 값, 이후 확정값은 응답으로만 갱신
      if (pendingChangesRef.current.length === 0) {
        confirmedSettingsRef.current =
          queryClient.getQueryData<MyAccountFieldsFragment>(accountKeys.myAccount)
            ?.notificationSettings ?? null
      }
      pendingChangesRef.current = [...pendingChangesRef.current, change]
      await queryClient.cancelQueries({ queryKey: accountKeys.myAccount })
      showConfirmedWithPendingChanges()
    },
    onSuccess: (settings) => {
      confirmedSettingsRef.current = settings
    },
    // 성공·실패 모두 자기 변경만 빼고 다시 그려, 실패해도 더 새로운 변경은 유지
    onSettled: async (_settings, _error, change) => {
      pendingChangesRef.current = pendingChangesRef.current.filter(
        (pendingChange) => pendingChange !== change,
      )
      showConfirmedWithPendingChanges()
      // 마지막 요청이 끝나면 서버 값으로 맞춤
      if (pendingChangesRef.current.length === 0) {
        await queryClient.invalidateQueries({ queryKey: accountKeys.myAccount })
      }
    },
  })
}

// 응답이 조회와 같은 필드라 다시 요청하지 않고 계정 설정 캐시에 바로 반영
function useUpdateProfileMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateProfile,
    onSuccess: async (account) => {
      // 저장 전 값을 담은 진행 중인 조회가 저장 결과를 덮지 않도록 취소
      await queryClient.cancelQueries({ queryKey: accountKeys.myAccount })
      queryClient.setQueryData(accountKeys.myAccount, account)
      void queryClient.invalidateQueries({ queryKey: accountKeys.me, exact: true })
    },
  })
}

function useRequestPhoneChangeMutation() {
  return useMutation({ mutationFn: requestPhoneChange })
}

function useVerifyPhoneChangeMutation() {
  return useMutation({
    mutationFn: ({ phone, code }: { phone: string; code: string }) =>
      verifyPhoneChange(phone, code),
  })
}

// 번호는 인증 때 서버가 이미 바꿔 저장 뒤 다시 조회
// 인증 직후 받으면 번호를 key로 쓰는 정보 수정 폼이 다시 그려져 입력이 사라짐
function useRefreshMyAccount() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: accountKeys.myAccount })
}

function useChangePasswordMutation() {
  return useMutation({ mutationFn: changePassword })
}

// USER_409(대표자로 있는 단체 남음)면 로그아웃하지 않고 error로 전달
function useWithdrawMutation() {
  return useMutation({
    mutationFn: async () => {
      const isWithdrawn = await withdraw()
      if (!isWithdrawn) {
        throw new Error('회원 탈퇴를 완료하지 못했습니다.')
      }
      // 탈퇴는 이미 끝나 로그아웃 실패와 관계없이 성공 처리, 남은 쿠키는 재발급 때 AUTH_005로 삭제됨
      await logout().catch(() => undefined)
    },
  })
}

export {
  useChangePasswordMutation,
  useMeQuery,
  useMyAccountQuery,
  useRefreshMyAccount,
  useRequestPhoneChangeMutation,
  useUpdateNotificationSettingsMutation,
  useUpdateProfileMutation,
  useVerifyPhoneChangeMutation,
  useWithdrawMutation,
}
export type { NotificationSettingKey }
