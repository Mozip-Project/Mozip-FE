'use client'

import { useState } from 'react'
import FileTextIcon from '@/assets/icons/fileText.svg'
import { EmptyState } from '@/components/ui/EmptyState/emptyState'
import { ErrorState } from '@/components/ui/ErrorState/errorState'
import { ListToolBar } from '@/components/ui/ListToolBar/listToolBar'
import {
  useOrganizationPostingsQuery,
  usePostingTabCountsQuery,
} from '@/features/posting/api/organizer/queries'
import {
  MANAGED_POSTING_STATUS_LABEL,
  MANAGED_POSTING_STATUSES,
  MANAGED_POSTING_TAB_STATUSES,
  type ManagedPosting,
  type ManagedPostingStatus,
} from '@/features/posting/types/managedPosting'
import { toManagedPosting } from '@/features/posting/utils/managedPosting'
import { ManagedPostingCard } from './managedPostingCard'
import { ManagedPostingListSkeleton } from './postingManageHomeSkeleton'

const EMPTY_STATE_COPY = {
  published: {
    title: '진행 중인 공고가 없어요',
    description: '공고를 작성하고 지원자를 모집해 보세요',
  },
  draft: {
    title: '작성 중인 공고가 없어요',
    description: '공고를 작성하고 지원자를 모집해 보세요',
  },
  closed: {
    title: '종료된 공고가 없어요',
    description: '모집이 끝나면 종료된 공고를 확인할 수 있어요',
  },
} satisfies Record<ManagedPostingStatus, { title: string; description: string }>

type PostingManageBoardProps = {
  organizationId: string
}

function PostingManageBoard({ organizationId }: PostingManageBoardProps) {
  const [status, setStatus] = useState<ManagedPostingStatus>('published')
  const postingsQuery = useOrganizationPostingsQuery(
    organizationId,
    MANAGED_POSTING_TAB_STATUSES[status],
  )
  const { data: tabCounts } = usePostingTabCountsQuery(organizationId)
  const tabs = MANAGED_POSTING_STATUSES.map((value) => ({
    value,
    label: MANAGED_POSTING_STATUS_LABEL[value],
    count: tabCounts?.[value],
  }))

  function renderPanel() {
    if (postingsQuery.data) {
      return (
        <ManagedPostingPanel status={status} postings={postingsQuery.data.map(toManagedPosting)} />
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
      <div className="flex flex-col gap-gap-m pt-gap-xl">{renderPanel()}</div>
    </ListToolBar>
  )
}

type ManagedPostingPanelProps = {
  status: ManagedPostingStatus
  postings: readonly ManagedPosting[]
}

function ManagedPostingPanel({ status, postings }: ManagedPostingPanelProps) {
  if (postings.length === 0) {
    return (
      <EmptyState
        icon={<FileTextIcon className="size-7" />}
        {...EMPTY_STATE_COPY[status]}
        className="min-h-112.5 justify-center border-0"
      />
    )
  }

  return (
    <ul className="flex flex-col gap-gap-m">
      {postings.map((posting) => (
        <li key={posting.id}>
          <ManagedPostingCard posting={posting} />
        </li>
      ))}
    </ul>
  )
}

export { PostingManageBoard }
