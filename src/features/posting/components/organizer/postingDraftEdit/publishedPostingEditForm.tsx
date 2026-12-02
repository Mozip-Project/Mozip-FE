'use client'

import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import ArrowRightIcon from '@/assets/icons/arrowRight.svg'
import { Button } from '@/components/ui/Button/button'
import { Callout } from '@/components/ui/Callout/callout'
import { LeaveConfirmDialog } from '@/components/ui/LeaveConfirmDialog/leaveConfirmDialog'
import { useCurrentOrganization } from '@/features/organization/hooks/useCurrentOrganization'
import { PostingCreateHeader } from '@/features/posting/components/organizer/postingCreate/postingCreateForm'
import { PostingInfoStep } from '@/features/posting/components/organizer/postingCreate/postingInfoStep/postingInfoStep'
import { PostingReviewStep } from '@/features/posting/components/organizer/postingCreate/postingReviewStep/postingReviewStep'
import { PostingScheduleStep } from '@/features/posting/components/organizer/postingCreate/postingScheduleStep/postingScheduleStep'
import { usePostingCreateStep } from '@/features/posting/hooks/usePostingCreateStep'
import { usePostingUpdate } from '@/features/posting/hooks/usePostingUpdate'
import type { PostingCreateValues } from '@/features/posting/schemas/postingCreateValues'
import type { RecruitTimeLock } from '@/features/posting/types'
import {
  getPostingCreateSteps,
  isStepComplete,
  type PostingCreateStep,
} from '@/features/posting/utils/postingCreateSteps'
import { cn } from '@/lib/utils'

// 서버(updatePosting)가 반영하는 단계와 검토 단계만 엶
const OPEN_STEP_IDS = new Set<PostingCreateStep['id']>(['info', 'schedule', 'review'])

function isStepLocked(stepId: PostingCreateStep['id'] | undefined) {
  return stepId !== undefined && !OPEN_STEP_IDS.has(stepId)
}

type PublishedPostingEditFormProps = {
  postingId: string
  hasInterview: boolean
  // 저장된 모집 시작, 마감 시각, 이미 지났으면 그 일시 잠금
  recruitStartAt: string | null
  recruitEndAt: string | null
  savedOrganizationId: string | undefined
  defaultValues: PostingCreateValues
}

function isPast(dateTime: string | null) {
  return dateTime !== null && new Date(dateTime) <= new Date()
}

function getRecruitTimeLock(recruitStartAt: string | null, recruitEndAt: string | null) {
  return { isStartLocked: isPast(recruitStartAt), isEndLocked: isPast(recruitEndAt) }
}

// File은 JSON으로 {}가 되어 이미지 교체를 놓치므로 파일 정보로 구분
function toValuesKey(values: unknown) {
  return JSON.stringify(values, (_key, value: unknown) =>
    value instanceof File ? [value.name, value.size, value.lastModified] : value,
  )
}

// 게시된 공고는 임시 저장 없이 수정 완료 때 한 번에 저장
function PublishedPostingEditForm({
  postingId,
  hasInterview,
  recruitStartAt,
  recruitEndAt,
  savedOrganizationId,
  defaultValues,
}: PublishedPostingEditFormProps) {
  const [recruitTimeLock, setRecruitTimeLock] = useState<RecruitTimeLock>(() =>
    getRecruitTimeLock(recruitStartAt, recruitEndAt),
  )
  const { control, register, getValues } = useForm<PostingCreateValues>({
    defaultValues,
    mode: 'onTouched',
  })
  const values = useWatch({ control })
  const steps = getPostingCreateSteps(hasInterview)
  const stepIds = steps.map(({ id }) => id)
  const { currentOrganizationId } = useCurrentOrganization(savedOrganizationId)
  const { stepIndex, moveToStep } = usePostingCreateStep({
    steps,
    initialFurthestIndex: 0,
  })
  const { update, isUpdating } = usePostingUpdate({
    postingId,
    hasInterview,
    // 잠긴 단계 오류는 이동 없이 안내만
    stepIds: stepIds.filter((stepId) => !isStepLocked(stepId)),
    onInvalidStep: (stepId) => moveToStepIndex(stepIds.indexOf(stepId)),
  })

  // 주소로 잠긴 단계를 열면 검토 단계 표시
  const reviewIndex = stepIds.indexOf('review')
  const currentIndex = isStepLocked(steps[stepIndex]?.id) ? reviewIndex : stepIndex
  const currentStepId = steps[currentIndex]?.id
  const isReviewStep = currentStepId === 'review'
  const canGoNext = !isReviewStep && isStepComplete(currentStepId, values, hasInterview)
  const canUpdate =
    isStepComplete('info', values, hasInterview) && isStepComplete('schedule', values, hasInterview)
  const hasUnsavedChanges = toValuesKey(values) !== toValuesKey(defaultValues)

  function moveToStepIndex(index: number) {
    moveToStep(index)
    window.scrollTo({ top: 0 })
  }

  // 화면을 연 뒤 지난 일시도 잠그고 전송 제외
  function handleUpdate() {
    const latestRecruitTimeLock = getRecruitTimeLock(recruitStartAt, recruitEndAt)
    setRecruitTimeLock(latestRecruitTimeLock)
    void update(getValues(), latestRecruitTimeLock)
  }

  // 잠긴 단계는 건너뜀
  function handleNext() {
    const nextIndex = steps.findIndex(({ id }, index) => index > currentIndex && !isStepLocked(id))
    if (canGoNext && nextIndex !== -1) {
      moveToStepIndex(nextIndex)
    }
  }

  return (
    <div className="flex flex-col gap-gap-xl">
      <PostingCreateHeader
        title="공고 수정"
        steps={steps}
        stepIndex={currentIndex}
        stepSelection={{
          // 열린 단계는 처음부터 다 갈 수 있고, 잠긴 단계는 검사에서 통과로 둠
          furthestIndex: steps.length - 1,
          isStepComplete: (index) =>
            isStepLocked(steps[index]?.id) ||
            isStepComplete(steps[index]?.id, values, hasInterview),
          isStepLocked: (index) => isStepLocked(steps[index]?.id),
          onSelect: moveToStepIndex,
        }}
        actions={
          isReviewStep ? (
            <Button size="m" disabled={!canUpdate || isUpdating} onClick={handleUpdate}>
              수정 완료
            </Button>
          ) : (
            <Button size="m" disabled={!canGoNext} onClick={handleNext}>
              다음
              <ArrowRightIcon aria-hidden />
            </Button>
          )
        }
      />
      <Callout
        tone="informative"
        title="게시된 공고는 공고 정보와 모집 일정만 수정할 수 있어요"
        className={cn('*:text-informative', !isReviewStep && '-mb-padding-l')}
      />
      {currentStepId === 'info' && <PostingInfoStep control={control} register={register} />}
      {currentStepId === 'schedule' && (
        <PostingScheduleStep
          control={control}
          hasInterview={hasInterview}
          recruitTimeLock={recruitTimeLock}
        />
      )}
      {isReviewStep && (
        <PostingReviewStep
          values={getValues()}
          hasInterview={hasInterview}
          organizationId={currentOrganizationId}
          onEditStep={(stepId) => moveToStepIndex(stepIds.indexOf(stepId))}
          isPublishedEdit
        />
      )}
      <LeaveConfirmDialog
        shouldConfirm={hasUnsavedChanges}
        description="지금 나가면 수정한 내용이 저장되지 않아요"
        stayLabel="계속 수정"
      />
    </div>
  )
}

export { PublishedPostingEditForm }
