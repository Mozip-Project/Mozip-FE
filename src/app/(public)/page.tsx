import { Suspense } from 'react'
import { PageHeader } from '@/components/ui/PageHeader/pageHeader'
import { ScrollToTopButton } from '@/components/ui/ScrollToTopButton/scrollToTopButton'
import { PostingListBoard } from '@/features/posting/components/applicant/postingList/postingListBoard'
import { PostingListHeader } from '@/features/posting/components/applicant/postingList/postingListHeader'
import { PostingListQueryProvider } from '@/features/posting/components/applicant/postingList/postingListQueryContext'

const PAGE_TITLE = '전체 공고'

export default function HomePage({ searchParams }: PageProps<'/'>) {
  return (
    <main className="flex flex-col gap-gap-l tablet:gap-12">
      <Suspense fallback={<PageHeader title={PAGE_TITLE} />}>
        <PostingListQueryProvider>
          <PostingListHeader title={PAGE_TITLE} />
          <PostingListBoard searchParams={searchParams} />
        </PostingListQueryProvider>
      </Suspense>
      {/* Figma 모바일 전체 공고, 태블릿 이상은 없음 */}
      <ScrollToTopButton className="fixed right-5 bottom-12 mb-[env(safe-area-inset-bottom)] tablet:hidden" />
    </main>
  )
}
