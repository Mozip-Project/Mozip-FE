import { Suspense } from 'react'
import { PostingAppBar } from '@/features/posting/components/applicant/postingDetail/postingAppBar'
import { PostingDetailContent } from '@/features/posting/components/applicant/postingDetail/postingDetailContent'
import { PostingDetailSkeleton } from '@/features/posting/components/applicant/postingDetail/postingDetailSkeleton'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: '공고 상세' }

const BACK_LINK = { href: '/applications', label: '내 지원' } as const

// 내 지원에서 연 공고 상세, 모집 마감 공고는 이 경로로만 확인
export default function ApplicationPostingDetailPage({
  params,
}: PageProps<'/applications/postings/[postingId]'>) {
  return (
    <>
      <PostingAppBar {...BACK_LINK} />
      <main>
        <Suspense fallback={<PostingDetailSkeleton backLink={BACK_LINK} />}>
          <PostingDetailContent params={params} backLink={BACK_LINK} canViewClosed />
        </Suspense>
      </main>
    </>
  )
}
