import { Suspense } from 'react'
import { CurrentPostingDraftEdit } from '@/features/posting/components/organizer/postingDraftEdit/currentPostingDraftEdit'
import { PostingDraftEditSkeleton } from '@/features/posting/components/organizer/postingDraftEdit/postingDraftEditSkeleton'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: '공고 작성' }

export default function PostingDraftEditPage({
  params,
}: PageProps<'/manage/postings/[postingId]/edit'>) {
  return (
    <Suspense fallback={<PostingDraftEditSkeleton />}>
      <CurrentPostingDraftEdit params={params} />
    </Suspense>
  )
}
