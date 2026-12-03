import FileTextIcon from '@/assets/icons/fileText.svg'
import { Badge } from '@/components/ui/Badge/badge'
import { EmptyState } from '@/components/ui/EmptyState/emptyState'
import { JobCard } from '@/components/ui/JobCard/jobCard'
import type { PostingListItem } from '@/features/posting/types'
import { getRecruitmentStatusBadgeProps } from '@/features/posting/utils/scheduleBadge'
import { PostingListPendingFrame } from './postingListPendingFrame'
import type { ReactNode } from 'react'

// 데스크톱 첫 줄(3열), 화면 내용이 뜨자마자 썸네일 요청
const EAGER_THUMBNAIL_COUNT = 3

type PostingListContentProps = {
  totalCount: number
  postings: readonly PostingListItem[]
  pagination: ReactNode
  pendingSkeleton: ReactNode
}

function PostingListContent({
  totalCount,
  postings,
  pagination,
  pendingSkeleton,
}: PostingListContentProps) {
  return (
    <div className="flex flex-col gap-gap-xl">
      {/* 조건·페이지를 바꾸는 동안 목록만 스켈레톤, 페이지 번호는 유지 */}
      <PostingListPendingFrame skeleton={pendingSkeleton}>
        {postings.length > 0 ? (
          <ul className="grid grid-cols-1 gap-gap-xl tablet:grid-cols-3">
            {postings.map(({ id, phase, ...posting }, index) => (
              <li key={id}>
                <JobCard
                  {...posting}
                  thumbnailLoading={index < EAGER_THUMBNAIL_COUNT ? 'eager' : 'lazy'}
                  thumbnailFetchPriority={index === 0 ? 'high' : 'auto'}
                  badge={<Badge {...getRecruitmentStatusBadgeProps(phase)} />}
                />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={<FileTextIcon className="size-7" />}
            title="조건에 맞는 결과가 없어요"
            description="검색 조건을 변경하거나 필터를 초기화해 보세요"
            className="min-h-162.5 justify-center border-0"
          />
        )}
      </PostingListPendingFrame>
      {/* 없는 페이지 번호로 들어와도 다른 페이지로 이동할 수 있게 결과가 있으면 표시 */}
      {totalCount > 0 && pagination}
    </div>
  )
}

export { PostingListContent }
