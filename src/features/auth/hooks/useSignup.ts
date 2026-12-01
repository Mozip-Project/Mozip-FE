import { useLoginMutation, useSignupMutation } from '@/features/auth/api/queries'
import { LOGIN_PATH, SIGNUP_WELCOME_PATH } from '@/features/auth/routes'
import type { SignupValues } from '@/features/auth/types'
import { ApiError } from '@/lib/apiError'
import { ERROR_TOAST, useToast, type ToastMessage } from '@/providers/toastProvider'
import { toPhoneDigits } from '@/utils/phone'

// 학교 메일 확인 뒤 10분 안에 가입하지 않음(reason EMAIL_NOT_VERIFIED)
const SCHOOL_VERIFICATION_EXPIRED_CODE = 'SCHOOL_400'
const SCHOOL_VERIFICATION_EXPIRED_TOAST = {
  title: '학교 메일 인증 시간이 지났어요',
  description: '학교 인증 단계에서 다시 인증해 주세요.',
  icon: 'error',
} satisfies ToastMessage

// 가입 직후 로그아웃 상태 캐시를 비우도록 새로고침 이동
function moveTo(path: string) {
  window.location.assign(path)
}

type UseSignupOptions = {
  // 학교 메일 인증 뒤 10분이 지나 거절되면 학교 인증만 다시 하도록 인증 상태 해제
  onSchoolVerificationExpired: () => void
}

function useSignup({ onSchoolVerificationExpired }: UseSignupOptions) {
  const { showToast } = useToast()
  const signupMutation = useSignupMutation()
  const loginMutation = useLoginMutation()
  // 성공 뒤 이동 전까지 재제출 방지
  const isSigningUp = signupMutation.isPending || signupMutation.isSuccess

  // TODO: 가입 거절 안내 문구 디자인 확인 필요, 학교 인증 만료 외에는 서버 메시지 토스트
  function handleSignupError(error: unknown) {
    if (error instanceof ApiError && error.code === SCHOOL_VERIFICATION_EXPIRED_CODE) {
      onSchoolVerificationExpired()
      showToast(SCHOOL_VERIFICATION_EXPIRED_TOAST)
      return
    }
    showToast(
      error instanceof ApiError
        ? { title: '가입하지 못했어요', description: error.message, icon: 'error' }
        : ERROR_TOAST.temporary,
    )
  }

  function submitSignup(values: SignupValues) {
    const phone = toPhoneDigits(values.phone)
    signupMutation
      .mutateAsync({
        phone,
        password: values.password,
        name: values.name.trim(),
        termsAgreed: values.isServiceTermsAgreed && values.isPrivacyTermsAgreed,
        marketingAgreed: values.isMarketingAgreed,
        schoolEmail: values.verifiedSchoolEmail ?? values.schoolEmail,
      })
      .then(
        // 가입은 끝나 로그인만 실패하면 로그인 화면에서 다시 시도
        () =>
          loginMutation.mutateAsync({ phone, password: values.password }).then(
            () => moveTo(SIGNUP_WELCOME_PATH),
            () => moveTo(LOGIN_PATH),
          ),
        handleSignupError,
      )
  }

  return { submitSignup, isSigningUp }
}

export { useSignup }
