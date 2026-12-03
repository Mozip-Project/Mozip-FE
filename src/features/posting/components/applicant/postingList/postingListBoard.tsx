import { cacheLife } from 'next/cache'
import { unstable_rethrow } from 'next/navigation'
import { connection } from 'next/server'
import { Suspense } from 'react'
import { getPostings } from '@/features/posting/api/applicant/api'
import { PostingFilterChips } from '@/features/posting/components/applicant/postingFilter/postingFilterChips'
import { PostingFilterPanel } from '@/features/posting/components/applicant/postingFilter/postingFilterPanel'
import { PostingFilterSheet } from '@/features/posting/components/applicant/postingFilter/postingFilterSheet'
import {
  getPostingListTotalPages,
  toPostingListItem,
  toPostingsVariables,
} from '@/features/posting/utils/postingList'
import { parsePostingListQuery } from '@/features/posting/utils/postingListQuery'
import type { PostingsQueryVariables } from '@/gql/graphql'
import type { SearchParamsSource } from '@/utils/searchParams'
import { PostingListContent } from './postingListContent'
import { PostingListLoadError } from './postingListLoadError'
import { PostingListPagination } from './postingListPagination'
import { PostingListPendingFrame } from './postingListPendingFrame'
import { PostingListSkeleton } from './postingListSkeleton'
import { PostingSortSelect } from './postingSortSelect'

const POSTING_LIST_PAGE_SIZE = 9
// UP·새 공고가 늦게 보이는 최대 시간과 맞춰 짧게, 브라우저 보관은 Next 최소값 30초
const POSTING_LIST_CACHE_LIFE = {
  stale: 30,
  revalidate: 60,
  expire: 60 * 60,
}

type PostingPagePromise = ReturnType<typeof getPostingsOrNull>

type PostingListBoardProps = {
  searchParams: Promise<SearchParamsSource>
}

async function PostingListBoard({ searchParams }: PostingListBoardProps) {
  const query = parsePostingListQuery(await searchParams)
  const postingPagePromise = getPostingsOrNull(toPostingsVariables(query, POSTING_LIST_PAGE_SIZE))
  // 조건이 바뀌어도 경계를 유지해 새 결과가 올 때까지 이전 결과 표시(이동이 transition이라 fallback 없음)

  return (
    <div className="flex items-start gap-12">
      <div className="hidden w-55 shrink-0 tablet:block">
        <PostingFilterPanel />
      </div>
      <section className="flex min-w-0 flex-1 flex-col gap-gap-l">
        <h2 className="sr-only">공고 목록</h2>
        <div className="flex items-center justify-between gap-gap-l">
          <p role="status" className="text-body2 font-medium text-neutral">
            <Suspense
              fallback={
                <span
                  aria-hidden
                  className="skeleton-bar inline-block h-4 w-16 animate-skeleton-delayed-show rounded-full align-middle"
                />
              }
            >
              <PostingTotalCount postingPagePromise={postingPagePromise} />
            </Suspense>
          </p>
          <div className="flex shrink-0 items-center gap-gap-s">
            <PostingFilterSheet />
            <PostingSortSelect />
          </div>
        </div>
        <PostingFilterChips />
        <Suspense fallback={<PostingListSkeleton cardCount={POSTING_LIST_PAGE_SIZE} />}>
          <PostingListResults postingPagePromise={postingPagePromise} />
        </Suspense>
      </section>
    </div>
  )
}

// 로그인과 무관한 공개 목록이라 조건별로 공유, 실패는 캐시하지 않음
async function getCachedPostings(variables: PostingsQueryVariables) {
  'use cache'
  cacheLife(POSTING_LIST_CACHE_LIFE)
  return getPostings(variables)
}

async function getPostingsOrNull(variables: PostingsQueryVariables) {
  try {
    return await getCachedPostings(variables)
  } catch (error) {
    unstable_rethrow(error)
    console.error(error)
    return null
  }
}

type PostingResultProps = {
  postingPagePromise: PostingPagePromise
}

async function PostingTotalCount({ postingPagePromise }: PostingResultProps) {
  const postingPage = await postingPagePromise

  if (!postingPage) {
    return null
  }

  return <>총 {postingPage.totalCount.toLocaleString('ko-KR')}건</>
}

async function PostingListResults({ postingPagePromise }: PostingResultProps) {
  const postingPage = await postingPagePromise
  const pendingSkeleton = (
    <PostingListSkeleton cardCount={POSTING_LIST_PAGE_SIZE} shouldShowImmediately />
  )

  if (!postingPage) {
    // 실패 화면에서 조건을 바꿔 다시 조회하는 동안에도 대기 표시
    return (
      <PostingListPendingFrame skeleton={pendingSkeleton}>
        <PostingListLoadError />
      </PostingListPendingFrame>
    )
  }

  const { totalCount, items } = postingPage
  // 마감 제외·D-day를 prerender 시점이 아닌 요청 시점 기준으로 계산
  await connection()
  const now = new Date()
  // 캐시된 목록에 남은 막 마감된 공고는 상세가 열리지 않아 제외, 전체 건수는 서버 값 그대로
  const openItems = items.filter((card) => Date.parse(card.recruitEndAt) >= now.getTime())

  return (
    <PostingListContent
      totalCount={totalCount}
      postings={openItems.map((card) => toPostingListItem(card, now))}
      pendingSkeleton={pendingSkeleton}
      pagination={
        <PostingListPagination
          totalPages={getPostingListTotalPages(totalCount, POSTING_LIST_PAGE_SIZE)}
        />
      }
    />
  )
}

export { PostingListBoard }
