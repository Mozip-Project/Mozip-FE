'use client'

import { useState } from 'react'
import { ErrorState } from '@/components/ui/ErrorState/errorState'
import { InlineNotice, InlineNoticeAction } from '@/components/ui/InlineNotice/inlineNotice'
import { ListToolBar } from '@/components/ui/ListToolBar/listToolBar'
import {
  useManagedPostingSummaryQuery,
  useOrganizationPostingsQuery,
} from '@/features/posting/api/organizer/queries'
import {
  MANAGED_POSTING_STATUS_LABEL,
  MANAGED_POSTING_STATUSES,
  type ManagedPostingStatus,
} from '@/features/posting/types'
import {
  MANAGED_POSTING_TAB_STATUSES,
  toManagedPosting,
} from '@/features/posting/utils/managedPosting'
import type { ManagedPostingSummaryQuery } from '@/gql/graphql'
import { ManagedPostingListSkeleton } from './managedPostingListSkeleton'
import { ManagedPostingPanel } from './managedPostingPanel'

type PostingCounts = ManagedPostingSummaryQuery['organization']['postingCounts']

const TAB_COUNT_FIELD = {
  published: 'published',
  draft: 'draft',
  closed: 'ended',
} satisfies Record<ManagedPostingStatus, keyof PostingCounts>

type PostingManageBoardProps = {
  organizationId: string
}

function PostingManageBoard({ organizationId }: PostingManageBoardProps) {
  const [status, setStatus] = useState<ManagedPostingStatus>('published')
  const summaryQuery = useManagedPostingSummaryQuery(organizationId)
  const postingsQuery = useOrganizationPostingsQuery(
    organizationId,
    MANAGED_POSTING_TAB_STATUSES[status],
  )
  // undefined는 조회 중, 탭 숫자를 '-'로 표시
  const postingCounts = summaryQuery.data?.postingCounts
  const tabs = MANAGED_POSTING_STATUSES.map((value) => ({
    value,
    label: MANAGED_POSTING_STATUS_LABEL[value],
    count: postingCounts ? postingCounts[TAB_COUNT_FIELD[value]] : null,
  }))

  function renderPanel() {
    if (postingsQuery.data) {
      return (
        <ManagedPostingPanel
          organizationId={organizationId}
          status={status}
          postings={postingsQuery.data.map(toManagedPosting)}
        />
      )
    }
    if (postingsQuery.isError) {
      return <ErrorState kind="temporary" homeHref="/manage" />
    }
    return <ManagedPostingListSkeleton />
  }

  return (
    <ListToolBar
      tabs={tabs}
      tabsLabel="공고 상태"
      value={status}
      onValueChange={setStatus}
      hasBottomGap
    >
      <div className="flex flex-col gap-gap-m pt-gap-xl">
        {/* 받은 목록은 유지하고 탭 숫자·UP 잔여 횟수만 다시 조회 */}
        {summaryQuery.isError && (
          <InlineNotice
            tone="critical"
            role="alert"
            action={
              <InlineNoticeAction onClick={() => void summaryQuery.refetch()}>
                다시 시도
              </InlineNoticeAction>
            }
          >
            일시적인 오류가 발생했습니다
          </InlineNotice>
        )}
        {renderPanel()}
      </div>
    </ListToolBar>
  )
}

export { PostingManageBoard }
