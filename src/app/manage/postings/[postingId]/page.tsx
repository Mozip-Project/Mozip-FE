import { Suspense } from 'react'
import { CurrentPostingManageDetail } from '@/features/posting/components/organizer/postingManageDetail/currentPostingManageDetail'
import { PostingManageDetailSkeleton } from '@/features/posting/components/organizer/postingManageDetail/postingManageDetailSkeleton'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: '공고 관리' }

export default function PostingManageDetailPage({
  params,
}: PageProps<'/manage/postings/[postingId]'>) {
  return (
    <Suspense fallback={<PostingManageDetailSkeleton />}>
      <CurrentPostingManageDetail params={params} />
    </Suspense>
  )
}
