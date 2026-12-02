import { keepPreviousData, skipToken, useMutation, useQuery } from '@tanstack/react-query'
import { ApiError } from '@/lib/apiError'
import {
  getSchoolEmailVerificationStatus,
  getSchools,
  login,
  logout,
  requestPhoneVerification,
  requestSchoolEmailVerification,
  signup,
  verifyPhone,
  verifySchoolEmail,
} from './api'
import { authKeys } from './keys'

const SCHOOL_EMAIL_STATUS_POLL_MS = 2000
const SCHOOL_EMAIL_ALREADY_CONFIRMED = { code: 'SCHOOL_409', reason: 'EMAIL_ALREADY_CONFIRMED' }

function useLoginMutation() {
  return useMutation({ mutationFn: login })
}

// AUTH_006이면 쿠키가 남아 있어 error로 전달
function useLogoutMutation() {
  return useMutation({ mutationFn: logout })
}

function useSignupMutation() {
  return useMutation({ mutationFn: signup })
}

function useRequestPhoneVerificationMutation() {
  return useMutation({ mutationFn: requestPhoneVerification })
}

function useVerifyPhoneMutation() {
  return useMutation({
    mutationFn: ({ phone, code }: { phone: string; code: string }) => verifyPhone(phone, code),
  })
}

// 빈 검색어는 요청 보류, 입력 중 목록이 깜박이지 않도록 이전 결과 유지
function useSchoolsQuery(keyword: string) {
  const trimmedKeyword = keyword.trim()

  return useQuery({
    queryKey: authKeys.schools(trimmedKeyword),
    queryFn: trimmedKeyword ? () => getSchools(trimmedKeyword) : skipToken,
    placeholderData: keepPreviousData,
  })
}

// 발송 접수 뒤 실제 발송 결과가 나올 때까지 조회, 화면이 보이지 않으면 멈춤
function useSchoolEmailStatusQuery(email: string, sendCount: number, isEnabled: boolean) {
  return useQuery({
    queryKey: authKeys.schoolEmailStatus(email, sendCount),
    queryFn: isEnabled ? () => getSchoolEmailVerificationStatus(email) : skipToken,
    // 화면을 다시 열면 발송 횟수가 처음부터라 이전 발송 결과를 남기지 않음
    gcTime: 0,
    refetchInterval: ({ state }) =>
      state.data === 'SENT' || state.data === 'FAILED' ? false : SCHOOL_EMAIL_STATUS_POLL_MS,
  })
}

function useRequestSchoolEmailVerificationMutation() {
  return useMutation({ mutationFn: requestSchoolEmailVerification })
}

// 이미 확인을 마친 메일이면 확인된 것으로 처리
function useVerifySchoolEmailMutation() {
  return useMutation({
    mutationFn: async ({ email, code }: { email: string; code: string }) => {
      try {
        return await verifySchoolEmail(email, code)
      } catch (error) {
        const isAlreadyConfirmed =
          error instanceof ApiError &&
          error.code === SCHOOL_EMAIL_ALREADY_CONFIRMED.code &&
          error.reason === SCHOOL_EMAIL_ALREADY_CONFIRMED.reason
        if (isAlreadyConfirmed) {
          return true
        }
        throw error
      }
    },
  })
}

export {
  useLoginMutation,
  useLogoutMutation,
  useRequestPhoneVerificationMutation,
  useRequestSchoolEmailVerificationMutation,
  useSchoolEmailStatusQuery,
  useSchoolsQuery,
  useSignupMutation,
  useVerifyPhoneMutation,
  useVerifySchoolEmailMutation,
}
