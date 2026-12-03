import { useLogoutMutation } from '@/features/auth/api/queries'
import { clearCurrentOrganization } from '@/features/organization/server/clearCurrentOrganization'
import { ApiError } from '@/lib/apiError'
import { useToast } from '@/providers/toastProvider'

const LOGGED_OUT_HOME_PATH = '/'
const LOGOUT_FAILED_DESCRIPTION = '잠시 후 다시 시도해 주세요'
const LOGOUT_NOTICE_STORAGE_KEY = 'mozip_logout_notice'
// 쿠키 삭제는 응답의 Set-Cookie로 처리돼 바로 떠나면 빠질 수 있어 이 시간까지만 대기
const CLEAR_ORGANIZATION_WAIT_MS = 1000

// 저장소를 쓸 수 없는 브라우저에서도 로그아웃 이동은 계속되도록 실패 무시
function reserveLogoutNotice() {
  try {
    window.sessionStorage.setItem(LOGOUT_NOTICE_STORAGE_KEY, 'true')
  } catch {
    return
  }
}

// 한 번 읽으면 지워 새로고침 때 다시 뜨지 않게 처리
function takeLogoutNotice() {
  try {
    const hasNotice = window.sessionStorage.getItem(LOGOUT_NOTICE_STORAGE_KEY) !== null
    window.sessionStorage.removeItem(LOGOUT_NOTICE_STORAGE_KEY)
    return hasNotice
  } catch {
    return false
  }
}

function waitForClearOrganization() {
  const timeout = new Promise((resolve) => setTimeout(resolve, CLEAR_ORGANIZATION_WAIT_MS))
  return Promise.race([clearCurrentOrganization(), timeout])
}

// 이전 계정의 쿼리 캐시와 모듈 상태를 모두 비우도록 새로고침 이동, 단체 쿠키 삭제가 실패·지연돼도 이동
function moveToLoggedOutHome() {
  void waitForClearOrganization()
    .catch(() => undefined)
    .finally(() => {
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- 이전 계정 캐시 초기화
      window.location.assign(LOGGED_OUT_HOME_PATH)
    })
}

// 실패하면 이동하지 않고 토스트로 안내, AUTH_006이면 쿠키가 남아 있어 이동 금지
function useLogout() {
  const { showToast } = useToast()
  const logoutMutation = useLogoutMutation()

  // mutate 개별 콜백은 응답 전에 화면을 떠나면 불리지 않아, 로그아웃이 끝나도 이동이 빠지지 않게 promise로 처리
  function logout() {
    logoutMutation.mutateAsync().then(
      () => {
        reserveLogoutNotice()
        moveToLoggedOutHome()
      },
      (error: unknown) => {
        showToast({
          title: '로그아웃하지 못했어요',
          description: error instanceof ApiError ? error.message : LOGOUT_FAILED_DESCRIPTION,
          icon: 'error',
        })
      },
    )
  }

  return { logout, isLoggingOut: logoutMutation.isPending }
}

export { moveToLoggedOutHome, takeLogoutNotice, useLogout }
