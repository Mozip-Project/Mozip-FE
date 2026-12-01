import { useWithdrawMutation } from '@/features/account/api/queries'
import { moveToLoggedOutHome } from '@/features/auth/hooks/useLogout'
import { ApiError } from '@/lib/apiError'
import { useToast } from '@/providers/toastProvider'

const WITHDRAW_FAILED_DESCRIPTION = '잠시 후 다시 시도해 주세요'
// 대표자로 있는 단체가 남은 경우
const REPRESENTATIVE_REMAINS_CODE = 'USER_409'

type UseWithdrawOptions = {
  // 실패 토스트 직전에 호출, 다이얼로그를 닫아 토스트가 가려지지 않게 함
  onFailed?: () => void
}

// 탈퇴하면 로그아웃 홈으로 새로고침 이동, 실패하면 이동 없이 토스트로 안내
function useWithdraw({ onFailed }: UseWithdrawOptions = {}) {
  const { showToast } = useToast()
  const withdrawMutation = useWithdrawMutation()

  function showFailedToast(error: unknown) {
    if (error instanceof ApiError && error.code === REPRESENTATIVE_REMAINS_CODE) {
      showToast({
        title: '대표자로 있는 단체가 있어 탈퇴할 수 없어요',
        description: '다른 운영진에게 대표자를 넘긴 뒤 다시 시도해 주세요',
        icon: 'error',
      })
      return
    }
    showToast({
      title: '탈퇴하지 못했어요',
      description: error instanceof ApiError ? error.message : WITHDRAW_FAILED_DESCRIPTION,
      icon: 'error',
    })
  }

  // mutate 개별 콜백은 응답 전에 화면을 떠나면 불리지 않아, 탈퇴가 끝나도 이동이 빠지지 않게 promise로 처리
  function withdraw() {
    withdrawMutation.mutateAsync().then(moveToLoggedOutHome, (error: unknown) => {
      onFailed?.()
      showFailedToast(error)
    })
  }

  return { withdraw, isWithdrawing: withdrawMutation.isPending }
}

export { useWithdraw }
