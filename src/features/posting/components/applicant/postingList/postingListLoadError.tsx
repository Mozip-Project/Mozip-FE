'use client'

import { useRouter } from 'next/navigation'
import { ErrorState } from '@/components/ui/ErrorState/errorState'

// 홈에만 있는 목록이라 홈 링크 대신 서버 목록 다시 조회
function PostingListLoadError() {
  const router = useRouter()

  return <ErrorState kind="temporary" onRetry={() => router.refresh()} className="min-h-162.5" />
}

export { PostingListLoadError }
