'use client'

import { useState } from 'react'
import { ErrorState } from '@/components/ui/ErrorState/errorState'
import { ListToolBar } from '@/components/ui/ListToolBar/listToolBar'
import { useOrganizationPostingsQuery } from '@/features/posting/api/organizer/queries'
import {
  MANAGED_POSTING_STATUS_LABEL,
  MANAGED_POSTING_STATUSES,
  MANAGED_POSTING_TAB_STATUSES,
  type ManagedPostingStatus,
} from '@/features/posting/types'
import { toManagedPosting } from '@/features/posting/utils/managedPosting'
import { ManagedPostingListSkeleton } from './managedPostingListSkeleton'
import { ManagedPostingPanel } from './managedPostingPanel'

type PostingManageBoardProps = {
  organizationId: string
}

function PostingManageBoard({ organizationId }: PostingManageBoardProps) {
  const [status, setStatus] = useState<ManagedPostingStatus>('published')
  const postingsQuery = useOrganizationPostingsQuery(
    organizationId,
    MANAGED_POSTING_TAB_STATUSES[status],
  )
  // TODO: 서버에 Organization.postingCounts가 생기면 탭 개수(count) 다시 표시
  const tabs = MANAGED_POSTING_STATUSES.map((value) => ({
    value,
    label: MANAGED_POSTING_STATUS_LABEL[value],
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

export { PostingManageBoard }
