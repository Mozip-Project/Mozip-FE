'use client'

import { useState } from 'react'
import type { PostingCreateValues } from '@/features/posting/schemas/postingCreateValues'
import type { PostingOrganization } from '@/features/posting/types'
import {
  getDraftRecruitmentPhase,
  getPreviewApplicationForms,
  toPostingPreviewDetail,
} from '@/features/posting/utils/postingPreview'
import { ApplicationFormPreview } from './applicationFormPreview'
import { PostingDetailPreview } from './postingDetailPreview'
import { PostingPreviewTabs } from './postingPreviewDialog'

type DraftPostingPreviewProps = {
  values: PostingCreateValues
  hasInterview: boolean
  // 진행 중인 다른 모집을 뺀 단체 소개, null은 조회 전
  organization: Omit<PostingOrganization, 'ongoingPostings'> | null
  coverImageUrl: string | null
}

// 작성 중인 값을 지원자 화면 모양으로 변환
function DraftPostingPreview({
  values,
  hasInterview,
  organization,
  coverImageUrl,
}: DraftPostingPreviewProps) {
  const [now] = useState(() => new Date())
  const detail = toPostingPreviewDetail(values, hasInterview)
  const phase = getDraftRecruitmentPhase(values, now)

  return (
    <PostingPreviewTabs
      detailPanel={
        <PostingDetailPreview
          detail={detail}
          coverImageUrl={coverImageUrl}
          isCoverImageUnoptimized
          organization={
            organization && {
              ...organization,
              // TODO: 서버에 otherActivePostings가 생기면 같은 단체 진행 중 공고로 채우기
              ongoingPostings: [],
            }
          }
          phase={phase}
          now={now}
        />
      }
      applicationPanel={
        <ApplicationFormPreview
          postingTitle={detail.title}
          forms={getPreviewApplicationForms(values, hasInterview)}
        />
      }
    />
  )
}

export { DraftPostingPreview }
