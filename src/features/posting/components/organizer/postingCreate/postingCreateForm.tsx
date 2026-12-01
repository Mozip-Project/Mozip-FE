'use client'

import { useRef, type ComponentProps, type ReactNode } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import ArrowRightIcon from '@/assets/icons/arrowRight.svg'
import { Button } from '@/components/ui/Button/button'
import { PageHeader } from '@/components/ui/PageHeader/pageHeader'
import { SaveStatus } from '@/components/ui/SaveStatus/saveStatus'
import { StepList } from '@/components/ui/StepList/stepList'
import { StickyTopBar } from '@/components/ui/StickyTopBar/stickyTopBar'
import { useCurrentOrganization } from '@/features/organization/hooks/useCurrentOrganization'
import { usePostingCreateStep } from '@/features/posting/hooks/usePostingCreateStep'
import type { SavedPostingDraft } from '@/features/posting/hooks/usePostingDraftSave'
import { usePostingPublish } from '@/features/posting/hooks/usePostingPublish'
import { usePostingStepSave } from '@/features/posting/hooks/usePostingStepSave'
import { usePostingStepTransition } from '@/features/posting/hooks/usePostingStepTransition'
import {
  EMPTY_POSTING_CREATE,
  type PostingCreateValues,
} from '@/features/posting/schemas/postingCreateValues'
import {
  getInitialFurthestIndex,
  getPostingCreateSteps,
  isStepComplete,
  type EditableStepId,
  type PostingCreateStep,
} from '@/features/posting/utils/postingCreateSteps'
import { getPositionNames } from '@/features/posting/utils/postingPositions'
import { useStickyTopBarHeight } from '@/hooks/useStickyTopBarHeight'
import { useToast } from '@/providers/toastProvider'
import { PostingFormStep } from './postingFormStep/postingFormStep'
import { PostingInfoStep } from './postingInfoStep/postingInfoStep'
import { PostingInterviewStep } from './postingInterviewStep/postingInterviewStep'
import { PostingMethodStep } from './postingMethodStep/postingMethodStep'
import { PostingReviewStep } from './postingReviewStep/postingReviewStep'
import { PostingScheduleStep } from './postingScheduleStep/postingScheduleStep'
import { PublishDialog } from './publishDialog'

type PostingCreateFormProps = {
  hasInterview: boolean
  savedOrganizationId: string | undefined
  defaultValues?: PostingCreateValues
  // 이어서 작성할 때 불러온 공고, 없으면 첫 저장에서 공고 생성
  savedDraft?: SavedPostingDraft
}

function PostingCreateForm({
  hasInterview,
  savedOrganizationId,
  defaultValues = EMPTY_POSTING_CREATE,
  savedDraft,
}: PostingCreateFormProps) {
  // 입력 칸 안내 문구는 지원서 작성과 같이 칸을 벗어난 뒤부터 표시
  const { control, register, getValues, setValue } = useForm<PostingCreateValues>({
    defaultValues,
    mode: 'onTouched',
  })
  const values = useWatch({ control })
  const [recruitType, positions, title] = useWatch({
    control,
    name: ['recruitType', 'positions', 'title'],
  })
  const steps = getPostingCreateSteps(hasInterview)
  const { showToast } = useToast()
  const { currentOrganizationId } = useCurrentOrganization(savedOrganizationId)

  const stepSave = usePostingStepSave({
    steps,
    organizationId: currentOrganizationId,
    hasInterview,
    savedDraft,
    getValues,
  })
  const {
    stepIndex: requestedStepIndex,
    furthestIndex,
    moveToStep,
  } = usePostingCreateStep({
    steps,
    initialFurthestIndex: () =>
      savedDraft ? getInitialFurthestIndex(steps, defaultValues, hasInterview) : 0,
  })
  const stepIndex = usePostingStepTransition({
    steps,
    requestedStepIndex,
    getValues,
    setValue,
    onStepEnter: stepSave.markUnsaved,
  })
  const { publish, isPublishing } = usePostingPublish({
    stepIds: steps.map(({ id }) => id),
    onInvalidStep: (stepId) => moveToStep(steps.findIndex(({ id }) => id === stepId)),
  })

  const currentStepId = steps[stepIndex]?.id
  const isReviewStep = currentStepId === 'review'
  const canGoNext = !isReviewStep && isStepComplete(currentStepId, values, hasInterview)
  // 서버가 제목 없는 공고를 저장하지 않아 제목이 있어야 임시 저장
  const canTemporarySave = stepSave.canSave && title.trim() !== '' && !stepSave.isSaving
  const positionNames = getPositionNames({ recruitType, positions })

  // 실패하면 그 단계로 이동해 안내를 보여 줌
  async function saveUnsavedSteps() {
    const failedIndex = await stepSave.saveUnsavedSteps()
    if (failedIndex === null) {
      return true
    }
    if (failedIndex !== stepIndex) {
      moveToStep(failedIndex)
    }
    return false
  }

  async function handleTemporarySave() {
    const isSaved = await saveUnsavedSteps()
    // 저장 뒤에도 계속 고칠 수 있어 보고 있는 단계는 다시 저장 대상
    stepSave.markUnsaved(currentStepId)
    if (isSaved) {
      showToast({
        title: '임시 저장되었습니다',
        description: '공고 관리 탭에서 언제든 이어 쓸 수 있어요',
      })
    }
  }

  // 저장에 실패하면 현재 단계에 머묾
  async function saveAndMoveToStep(index: number) {
    if (stepSave.isSaving) {
      return
    }
    if (await stepSave.saveStep(currentStepId)) {
      moveToStep(index)
    }
  }

  function handleNext() {
    if (canGoNext) {
      void saveAndMoveToStep(stepIndex + 1)
    }
  }

  // 화면의 최신 값이 게시되도록 저장 없이 떠난 단계부터 저장
  async function handlePublish() {
    if (!(await saveUnsavedSteps())) {
      return false
    }
    return publish(stepSave.postingId)
  }

  function handleEditStep(stepId: EditableStepId) {
    moveToStep(steps.findIndex((step) => step.id === stepId))
  }

  return (
    <div className="flex flex-col gap-gap-xl">
      <PostingCreateHeader
        steps={steps}
        stepIndex={stepIndex}
        stepSelection={{
          furthestIndex,
          isStepComplete: (index) => isStepComplete(steps[index]?.id, values, hasInterview),
          onSelect: (index) => void saveAndMoveToStep(index),
        }}
        saveState={stepSave.saveState}
        actions={
          <>
            <Button
              variant="secondary"
              size="m"
              disabled={!canTemporarySave}
              onClick={() => void handleTemporarySave()}
            >
              임시 저장
            </Button>
            {isReviewStep ? (
              <PublishDialog
                isPublishing={stepSave.isSaving || isPublishing}
                onPublish={handlePublish}
              />
            ) : (
              <Button
                size="m"
                disabled={!canGoNext || !stepSave.canSave || stepSave.isSaving}
                onClick={handleNext}
                data-track-target="posting_next"
              >
                다음
                <ArrowRightIcon aria-hidden />
              </Button>
            )}
          </>
        }
      />
      {currentStepId === 'info' && <PostingInfoStep control={control} register={register} />}
      {currentStepId === 'schedule' && (
        <PostingScheduleStep control={control} hasInterview={hasInterview} />
      )}
      {currentStepId === 'method' && <PostingMethodStep control={control} />}
      {currentStepId === 'interview' && <PostingInterviewStep control={control} />}
      {currentStepId === 'form' && (
        <PostingFormStep control={control} positionNames={positionNames} />
      )}
      {isReviewStep && (
        <PostingReviewStep
          values={getValues()}
          hasInterview={hasInterview}
          organizationId={currentOrganizationId}
          onEditStep={handleEditStep}
        />
      )}
    </div>
  )
}

type PostingCreateHeaderProps = {
  steps: readonly PostingCreateStep[]
  stepIndex: number
  stepSelection: ComponentProps<typeof StepList>['stepSelection']
  saveState: ComponentProps<typeof SaveStatus>
  // 임시 저장·다음(검토 단계는 게시) 버튼
  actions: ReactNode
}

// 스크롤해도 제목·단계 목록이 보이도록 상단 고정
function PostingCreateHeader({
  steps,
  stepIndex,
  stepSelection,
  saveState,
  actions,
}: PostingCreateHeaderProps) {
  const stickyHeaderRef = useRef<HTMLDivElement>(null)
  useStickyTopBarHeight(stickyHeaderRef)

  return (
    <StickyTopBar className="-mb-gap-xl">
      <div ref={stickyHeaderRef} className="flex flex-col gap-gap-xl pb-gap-xl">
        <PageHeader
          title="공고 작성"
          actions={<div className="flex items-center gap-gap-m">{actions}</div>}
        />
        <div className="flex items-center justify-between gap-gap-l">
          <StepList
            label="공고 작성 단계"
            steps={steps}
            currentIndex={stepIndex}
            stepSelection={stepSelection}
          />
          <SaveStatus {...saveState} />
        </div>
      </div>
    </StickyTopBar>
  )
}

export { PostingCreateForm }
