'use client'

import { useState } from 'react'
import CheckIcon from '@/assets/icons/check.svg'
import { Badge } from '@/components/ui/Badge/badge'
import { Button } from '@/components/ui/Button/button'
import { InlineNotice } from '@/components/ui/InlineNotice/inlineNotice'
import { JobCard } from '@/components/ui/JobCard/jobCard'
import { useOrganizationQuery } from '@/features/organization/api/queries'
import { ORGANIZATION_TYPE_LABEL } from '@/features/organization/types'
import { DraftPostingPreview } from '@/features/posting/components/organizer/postingPreview/draftPostingPreview'
import { PostingPreviewDialog } from '@/features/posting/components/organizer/postingPreview/postingPreviewDialog'
import type { PostingCreateValues } from '@/features/posting/schemas/postingCreateValues'
import type { EditableStepId } from '@/features/posting/utils/postingCreateSteps'
import { getDraftRecruitmentPhase } from '@/features/posting/utils/postingPreview'
import { getPositionNames } from '@/features/posting/utils/postingQuestions'
import {
  formatRecruitStart,
  getPostingInfoRows,
  getScheduleItems,
} from '@/features/posting/utils/postingReview'
import { getRecruitmentStatusBadgeProps } from '@/features/posting/utils/scheduleBadge'
import { useObjectUrl } from '@/hooks/useObjectUrl'
import { FormReview, MethodReview, PostingInfoReview, ScheduleReview } from './reviewSections'

type PostingReviewStepProps = {
  values: PostingCreateValues
  hasInterview: boolean
  organizationId: string | null
  onEditStep: (stepId: EditableStepId) => void
  // 게시된 공고 수정은 공고 정보·모집 일정만 수정 가능, 게시 안내 숨김
  isPublishedEdit?: boolean
}

function PostingReviewStep({
  values,
  hasInterview,
  organizationId,
  onEditStep,
  isPublishedEdit = false,
}: PostingReviewStepProps) {
  const positionNames = getPositionNames(values)

  return (
    <div className="flex flex-col gap-gap-xl">
      {!isPublishedEdit && values.recruitStartDate && (
        <InlineNotice tone="informative" icon={CheckIcon} title="게시할 준비가 끝났어요">
          공고 게시 시 {formatRecruitStart(values.recruitStartDate, values.recruitStartTime)} 부터
          지원서를 받을 수 있어요. 순위가 밀리면 다시 UP할 수 있어요.
        </InlineNotice>
      )}
      <div className="flex items-start gap-gap-xl">
        <div className="flex min-w-0 flex-1 flex-col gap-gap-l">
          <PostingInfoReview rows={getPostingInfoRows(values)} onEdit={() => onEditStep('info')} />
          <ScheduleReview
            items={getScheduleItems(values, hasInterview)}
            onEdit={() => onEditStep('schedule')}
          />
          <MethodReview
            positionNames={positionNames}
            onEdit={isPublishedEdit ? undefined : () => onEditStep('method')}
          />
          <FormReview
            questionSets={values.questionSets}
            positionNames={positionNames}
            hasInterview={hasInterview}
            onEdit={isPublishedEdit ? undefined : () => onEditStep('form')}
          />
        </div>
        <PostingPreview
          values={values}
          hasInterview={hasInterview}
          organizationId={organizationId}
          positionNames={positionNames}
        />
      </div>
    </div>
  )
}

type PostingPreviewProps = Omit<PostingReviewStepProps, 'onEditStep' | 'isPublishedEdit'> & {
  positionNames: string[]
}

function PostingPreview({
  values,
  hasInterview,
  organizationId,
  positionNames,
}: PostingPreviewProps) {
  const { data: organization } = useOrganizationQuery(organizationId)
  const thumbnailSrc = useObjectUrl(values.mainImage) ?? values.savedMainImageUrl ?? undefined
  // 게시 직후가 아니라 지금 시각 기준 실제 상태(모집 예정·모집 중)
  const [now] = useState(() => new Date())
  const phase = getDraftRecruitmentPhase(values, now)

  return (
    <section className="flex w-70 shrink-0 flex-col gap-gap-m rounded-l border border-neutral-subtle bg-layer-default p-padding-l">
      <h2 className="text-label1 font-semibold text-neutral">지원자에게 이렇게 보여요</h2>
      {/* 지원자에게 보이는 모습만 확인, 카드 안 링크·스크랩 조작 차단 */}
      <div inert>
        <JobCard
          href="/"
          title={values.title.trim()}
          organizationType={organization ? ORGANIZATION_TYPE_LABEL[organization.type] : ''}
          organizationName={organization?.name ?? ''}
          badge={phase && <Badge {...getRecruitmentStatusBadgeProps(phase)} />}
          tags={positionNames}
          isThumbnailUnoptimized
          thumbnailSrc={thumbnailSrc}
        />
      </div>
      <PostingPreviewDialog
        trigger={
          <Button variant="secondary" size="m" className="w-full">
            미리보기
          </Button>
        }
      >
        <DraftPostingPreview
          values={values}
          hasInterview={hasInterview}
          organization={
            organization
              ? {
                  name: organization.name,
                  logoUrl: organization.logoUrl,
                  type: organization.type,
                  tagline: organization.tagline,
                  fields: organization.fields,
                  keywords: organization.keywords,
                  links: organization.links.map(({ url }) => url),
                }
              : null
          }
          coverImageUrl={thumbnailSrc ?? null}
        />
      </PostingPreviewDialog>
    </section>
  )
}

export { PostingReviewStep }
