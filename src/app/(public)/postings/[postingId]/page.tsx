import { Suspense } from 'react'
import { PostingAppBar } from '@/features/posting/components/applicant/postingDetail/postingAppBar'
import { PostingDetailContent } from '@/features/posting/components/applicant/postingDetail/postingDetailContent'
import { PostingDetailSkeleton } from '@/features/posting/components/applicant/postingDetail/postingDetailSkeleton'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: '공고 상세' }

const BACK_LINK = { href: '/', label: '전체 공고' } as const

export default function PostingDetailPage({ params }: PageProps<'/postings/[postingId]'>) {
  return (
    <>
      <PostingAppBar {...BACK_LINK} />
      <main>
        <Suspense fallback={<PostingDetailSkeleton backLink={BACK_LINK} />}>
          {/* TODO: 모집 마감 공고는 전체 공고 경로에서 안 보이게 처리 */}
          <PostingDetailContent params={params} backLink={BACK_LINK} />
        </Suspense>
      </main>
    </>
  )
}
