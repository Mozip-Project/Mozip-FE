'use client'

import { useToast, type ToastMessage } from '@/providers/toastProvider'

// MVP 미구현, 화면 이동 없이 안내만
const COMING_SOON_TOAST = { title: '준비 중인 기능이에요', icon: 'alert' } satisfies ToastMessage

const HELP_BUTTON_CLASS_NAME =
  'cursor-pointer text-label2 font-medium text-neutral-subtle outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring focus-visible:outline-solid'

function AccountHelpButtons() {
  const { showToast } = useToast()

  function handleComingSoonClick() {
    showToast(COMING_SOON_TOAST)
  }

  return (
    <div className="flex items-center justify-center gap-gap-m">
      <button type="button" onClick={handleComingSoonClick} className={HELP_BUTTON_CLASS_NAME}>
        계정 찾기
      </button>
      <span aria-hidden className="h-3 border-l border-neutral-weak" />
      <button type="button" onClick={handleComingSoonClick} className={HELP_BUTTON_CLASS_NAME}>
        비밀번호 재설정
      </button>
    </div>
  )
}

export { AccountHelpButtons }
