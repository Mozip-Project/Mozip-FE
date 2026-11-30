import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { MyAccountFieldsFragment } from '@/gql/graphql'
import {
  changePassword,
  getMe,
  getMyAccount,
  logout,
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

// 응답 도착 순서가 서버 처리 순서와 다를 수 있어 응답 대신 마지막 요청이 끝날 때 다시 조회
function useUpdateNotificationSettingsMutation() {
  const queryClient = useQueryClient()

  function setNotificationSetting(key: NotificationSettingKey, isEnabled: boolean) {
    queryClient.setQueryData<MyAccountFieldsFragment>(accountKeys.myAccount, (account) =>
      account
        ? {
            ...account,
            notificationSettings: { ...account.notificationSettings, [key]: isEnabled },
          }
        : account,
    )
  }

  return useMutation({
    mutationKey: accountMutationKeys.notificationSettings,
    // 전체 값을 덮어써서 앞 요청 결과(실패로 되돌린 값 포함)를 반영하도록 요청을 차례로 실행, 화면 반영(onMutate)은 즉시
    scope: { id: 'account-notification-settings' },
    // 모든 값을 보내야 해서 onMutate로 바꾼 값이 들어간 캐시를 읽어 전송
    mutationFn: (_change: NotificationSettingChange) => {
      const settings = queryClient.getQueryData<MyAccountFieldsFragment>(
        accountKeys.myAccount,
      )?.notificationSettings
      if (!settings) {
        throw new Error('계정 설정 조회 전에는 알림 설정을 바꿀 수 없음')
      }

      const { notifyResult, notifyScrap, notifyOperator, notifyMarketing } = settings
      return updateNotificationSettings({
        notifyResult,
        notifyScrap,
        notifyOperator,
        notifyMarketing,
      })
    },
    onMutate: async ({ key, isEnabled }) => {
      await queryClient.cancelQueries({ queryKey: accountKeys.myAccount })
      setNotificationSetting(key, isEnabled)
    },
    onError: (_error, { key, isEnabled }) => {
      setNotificationSetting(key, !isEnabled)
    },
    onSettled: async () => {
      const isLastPendingChange =
        queryClient.isMutating({ mutationKey: accountMutationKeys.notificationSettings }) === 1
      if (isLastPendingChange) {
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

function useChangePasswordMutation() {
  return useMutation({ mutationFn: changePassword })
}

// AUTH_006이면 쿠키가 남아 있어 error로 전달
function useLogoutMutation() {
  return useMutation({ mutationFn: logout })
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
  useLogoutMutation,
  useMeQuery,
  useMyAccountQuery,
  useRequestPhoneChangeMutation,
  useUpdateNotificationSettingsMutation,
  useUpdateProfileMutation,
  useVerifyPhoneChangeMutation,
  useWithdrawMutation,
}
export type { NotificationSettingKey }
