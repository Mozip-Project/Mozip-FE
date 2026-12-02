import { Suspense } from 'react'
import { PostingAppBar } from '@/features/posting/components/applicant/postingDetail/postingAppBar'
import { PostingDetailContent } from '@/features/posting/components/applicant/postingDetail/postingDetailContent'
import { PostingDetailSkeleton } from '@/features/posting/components/applicant/postingDetail/postingDetailSkeleton'

const BACK_LINK = { href: '/', label: '전체 공고' } as const

export default function PostingDetailPage({ params }: PageProps<'/postings/[postingId]'>) {
  return (
    <>
      <PostingAppBar {...BACK_LINK} />
      <main>
        <Suspense fallback={<PostingDetailSkeleton backLink={BACK_LINK} />}>
          <PostingDetailContent params={params} backLink={BACK_LINK} canViewClosed={false} />
        </Suspense>
      </main>
    </>
  )
}
