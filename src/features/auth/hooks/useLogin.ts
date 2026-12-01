import { useLoginMutation } from '@/features/auth/api/queries'
import { ApiError } from '@/lib/apiError'
import { useToast } from '@/providers/toastProvider'
import { toPhoneDigits } from '@/utils/phone'

const LOGIN_MISMATCH_CODE = 'AUTH_001'
const LOGIN_FAILED_DESCRIPTION = '잠시 후 다시 시도해 주세요'
// 로그인하면 항상 지원자 홈, 운영진은 GNB 전환 버튼으로 이동
const APPLICANT_HOME_PATH = '/'

function moveToApplicantHome() {
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- 로그아웃 상태 캐시 초기화
  window.location.assign(APPLICANT_HOME_PATH)
}

type LoginValues = {
  phone: string
  password: string
}

type UseLoginOptions = {
  onMismatch: () => void
}

function useLogin({ onMismatch }: UseLoginOptions) {
  const { showToast } = useToast()
  const loginMutation = useLoginMutation()

  const isMismatch =
    loginMutation.error instanceof ApiError && loginMutation.error.code === LOGIN_MISMATCH_CODE
  // 성공 뒤 이동 전까지 재제출 방지
  const isLoggingIn = loginMutation.isPending || loginMutation.isSuccess

  // 요청 중 reset은 중복 제출을 열어 실패 때만 해제
  function clearLoginError() {
    if (loginMutation.isError) {
      loginMutation.reset()
    }
  }

  function handleLoginError(error: unknown) {
    if (error instanceof ApiError && error.code === LOGIN_MISMATCH_CODE) {
      onMismatch()
      return
    }
    showToast({
      title: '로그인하지 못했어요',
      description: error instanceof ApiError ? error.message : LOGIN_FAILED_DESCRIPTION,
      icon: 'error',
    })
  }

  // 응답 전 화면 이탈에도 이동하도록 mutateAsync 사용
  function login({ phone, password }: LoginValues) {
    loginMutation
      .mutateAsync({ phone: toPhoneDigits(phone), password })
      .then(moveToApplicantHome, handleLoginError)
  }

  return { login, isLoggingIn, isMismatch, clearLoginError }
}

export { useLogin }
