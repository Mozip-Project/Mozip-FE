import { Suspense } from 'react'
import { PostingManageDetailSkeleton } from '@/features/posting/components/organizer/postingManageDetail/postingManageDetailSkeleton'
import { CurrentPostingManageEntry } from '@/features/posting/components/organizer/postingManageEntry/currentPostingManageEntry'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: '모집 관리' }

export default function PostingManagePage() {
  return (
    <Suspense fallback={<PostingManageDetailSkeleton />}>
      <CurrentPostingManageEntry />
    </Suspense>
  )
}
