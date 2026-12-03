import { Suspense } from 'react'
import {
  DocumentResultContent,
  DocumentResultContentFallback,
} from '@/features/recruitment/components/organizer/documentResult/documentResultContent'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: '서류 평가 취합' }

export default function DocumentReviewSummaryPage() {
  return (
    <div className="flex page-min-height flex-col gap-gap-xl">
      {/* 확정 여부와 URL 조건은 클라이언트에서 조회, 정적 셸에는 제목과 스켈레톤만 포함 */}
      <Suspense fallback={<DocumentResultContentFallback />}>
        <DocumentResultContent />
      </Suspense>
    </div>
  )
}
