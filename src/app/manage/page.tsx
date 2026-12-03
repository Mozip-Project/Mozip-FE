import { Suspense } from 'react'
import { CurrentOrganizationOpeningGate } from '@/features/organization/components/organizationOpening/currentOrganizationOpeningGate'
import { CurrentPostingManageHome } from '@/features/posting/components/organizer/postingManageHome/currentPostingManageHome'
import { PostingManageHomeSkeleton } from '@/features/posting/components/organizer/postingManageHome/postingManageHomeSkeleton'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: '운영진 홈' }

export default function ManageHomePage() {
  return (
    <main className="flex flex-col gap-12">
      <Suspense fallback={<PostingManageHomeSkeleton />}>
        {/* 승인 후 처음 들어오면 공고 목록 대신 개설 완료 안내 */}
        <CurrentOrganizationOpeningGate loadingFallback={<PostingManageHomeSkeleton />}>
          <CurrentPostingManageHome />
        </CurrentOrganizationOpeningGate>
      </Suspense>
    </main>
  )
}
