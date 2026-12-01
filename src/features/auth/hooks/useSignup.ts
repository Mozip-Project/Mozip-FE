import { useLoginMutation, useSignupMutation } from '@/features/auth/api/queries'
import { LOGIN_PATH, SIGNUP_WELCOME_PATH } from '@/features/auth/routes'
import type { SignupValues } from '@/features/auth/types'
import { ApiError } from '@/lib/apiError'
import { ERROR_TOAST, useToast } from '@/providers/toastProvider'
import { toPhoneDigits } from '@/utils/phone'

// 가입 직후 로그아웃 상태 캐시를 비우도록 새로고침 이동
function moveTo(path: string) {
  window.location.assign(path)
}

function useSignup() {
  const { showToast } = useToast()
  const signupMutation = useSignupMutation()
  const loginMutation = useLoginMutation()
  // 성공 뒤 이동 전까지 재제출 방지
  const isSigningUp = signupMutation.isPending || signupMutation.isSuccess

  // TODO: 가입된 번호(USER_001)·학교 메일 인증 만료(SCHOOL_400) 안내 디자인 확인 필요, 지금은 서버 메시지 토스트
  function handleSignupError(error: unknown) {
    showToast(
      error instanceof ApiError
        ? { title: '가입하지 못했어요', description: error.message, icon: 'error' }
        : ERROR_TOAST.temporary,
    )
  }

  // TODO: 프로필 사진은 저장 API가 없어 보내지 않음(가입 필드·업로드 purpose·updateProfile 모두 없음)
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
