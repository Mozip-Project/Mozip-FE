import { getPostingDetailPath } from '@/features/posting/routes'
import { ERROR_TOAST, useToast } from '@/providers/toastProvider'

// 지원자가 여는 공고 상세 주소, 도메인은 지금 접속한 주소 기준
function usePostingLinkCopy(postingId: string) {
  const { showToast } = useToast()

  async function copyPostingLink() {
    const postingUrl = new URL(getPostingDetailPath(postingId), window.location.origin).toString()

    try {
      await navigator.clipboard.writeText(postingUrl)
      showToast({ title: '공고 링크를 복사했어요' })
    } catch {
      showToast(ERROR_TOAST.temporary)
    }
  }

  return { copyPostingLink }
}

export { usePostingLinkCopy }
