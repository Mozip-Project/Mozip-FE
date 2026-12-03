'use client'

import { useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import ArrowRightIcon from '@/assets/icons/arrowRight.svg'
import { Button } from '@/components/ui/Button/button'
import { LeaveConfirmDialog } from '@/components/ui/LeaveConfirmDialog/leaveConfirmDialog'
import { PageHeader } from '@/components/ui/PageHeader/pageHeader'
import { SaveStatus } from '@/components/ui/SaveStatus/saveStatus'
import { StepList } from '@/components/ui/StepList/stepList'
import { StickyTopBar } from '@/components/ui/StickyTopBar/stickyTopBar'
import { useCurrentOrganization } from '@/features/organization/hooks/useCurrentOrganization'
import { usePostingCreateStep } from '@/features/posting/hooks/usePostingCreateStep'
import {
  usePostingDraftSave,
  type SavedPostingDraft,
} from '@/features/posting/hooks/usePostingDraftSave'
import { usePostingPublish } from '@/features/posting/hooks/usePostingPublish'
import { usePostingStepTransition } from '@/features/posting/hooks/usePostingStepTransition'
import {
  EMPTY_POSTING_CREATE,
  type PostingCreateValues,
} from '@/features/posting/schemas/postingCreateValues'
import { findFirstQuestionWithIssue } from '@/features/posting/schemas/postingFormSchema'
import {
  getInitialFurthestIndex,
  getPostingCreateSteps,
  isStepComplete,
  type EditableStepId,
  type PostingCreateStep,
} from '@/features/posting/utils/postingCreateSteps'
import { getPositionNames } from '@/features/posting/utils/postingQuestions'
import { useStickyTopBarHeight } from '@/hooks/useStickyTopBarHeight'
import { useToast } from '@/providers/toastProvider'
import { PostingFormStep, type QuestionIssueReveal } from './postingFormStep/postingFormStep'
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

// File은 JSON으로 {}가 되어 이미지 교체를 놓치므로 파일 정보로 구분
function toValuesKey(values: unknown) {
  return JSON.stringify(values, (_key, value: unknown) =>
    value instanceof File ? [value.name, value.size, value.lastModified] : value,
  )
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

  const draftSave = usePostingDraftSave({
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
    onStepEnter: draftSave.markUnsaved,
  })
  const { publish, isPublishing } = usePostingPublish({
    stepIds: steps.map(({ id }) => id),
    onInvalidStep: (stepId) => moveToStep(steps.findIndex(({ id }) => id === stepId)),
  })

  const [issueReveal, setIssueReveal] = useState<QuestionIssueReveal | null>(null)
  const [savedValuesKey, setSavedValuesKey] = useState(() => toValuesKey(defaultValues))
  const hasUnsavedChanges = toValuesKey(values) !== savedValuesKey

  const currentStepId = steps[stepIndex]?.id
  const isReviewStep = currentStepId === 'review'
  const canGoNext = !isReviewStep && isStepComplete(currentStepId, values, hasInterview)
  // 지원서 양식은 다음을 막지 않고 첫 빈 문항을 보여 줌
  const isFormStep = currentStepId === 'form'
  // 서버가 제목 없는 공고를 저장하지 않아 제목이 있어야 임시 저장
  const canTemporarySave = draftSave.canSave && title.trim() !== '' && !draftSave.isSaving
  const positionNames = getPositionNames({ recruitType, positions })

  function revealQuestionIssue() {
    const issueQuestion = findFirstQuestionWithIssue(getValues('questionSets'))
    if (issueQuestion) {
      setIssueReveal((previous) => ({ ...issueQuestion, request: (previous?.request ?? 0) + 1 }))
    }
  }

  // 저장 중 고친 값은 요청에 없으므로 보고 있는 단계를 다시 저장 대상으로 남김
  function updateSavedValuesKey(savingValuesKey: string) {
    if (toValuesKey(getValues()) !== savingValuesKey) {
      draftSave.markUnsaved(currentStepId)
    }
    // 저장 없이 떠난 단계가 남으면 아직 미저장
    if (!draftSave.hasUnsavedSteps()) {
      setSavedValuesKey(savingValuesKey)
    }
  }

  // 실패하면 그 단계로 이동해 안내를 보여 줌
  async function saveUnsavedSteps() {
    const savingValuesKey = toValuesKey(getValues())
    const failedIndex = await draftSave.saveUnsavedSteps()
    if (failedIndex === null) {
      updateSavedValuesKey(savingValuesKey)
      return true
    }
    if (failedIndex !== stepIndex) {
      moveToStep(failedIndex)
    } else if (isFormStep) {
      // 서버가 질문 빈 문항 저장을 거절
      revealQuestionIssue()
    }
    return false
  }

  async function handleTemporarySave() {
    const isSaved = await saveUnsavedSteps()
    // 저장 뒤에도 계속 고칠 수 있어 보고 있는 단계는 다시 저장 대상
    draftSave.markUnsaved(currentStepId)
    if (isSaved) {
      showToast({ title: '임시 저장했어요' })
    }
  }

  // 저장에 실패하면 현재 단계에 머묾
  async function saveAndMoveToStep(index: number) {
    if (draftSave.isSaving) {
      return
    }
    const savingValuesKey = toValuesKey(getValues())
    if (await draftSave.saveStep(currentStepId)) {
      updateSavedValuesKey(savingValuesKey)
      moveToStep(index)
    } else if (isFormStep) {
      revealQuestionIssue()
    }
  }

  function handleNext() {
    if (canGoNext) {
      void saveAndMoveToStep(stepIndex + 1)
      return
    }
    if (isFormStep) {
      revealQuestionIssue()
    }
  }

  // 화면의 최신 값이 게시되도록 저장 없이 떠난 단계부터 저장
  async function handlePublish() {
    if (!(await saveUnsavedSteps())) {
      return false
    }
    return publish(draftSave.postingId)
  }

  function handleEditStep(stepId: EditableStepId) {
    moveToStep(steps.findIndex((step) => step.id === stepId))
  }

  return (
    <div className="flex flex-col gap-gap-xl">
      <PostingCreateHeader
        title="공고 작성"
        steps={steps}
        stepIndex={stepIndex}
        stepSelection={{
          furthestIndex,
          isStepComplete: (index) => isStepComplete(steps[index]?.id, values, hasInterview),
          onSelect: (index) => void saveAndMoveToStep(index),
        }}
        saveState={draftSave.saveState}
        actions={
          <>
            <Button
              variant="secondary"
              size="m"
              disabled={!canTemporarySave}
              onClick={() => void handleTemporarySave()}
              className="disabled:border-transparent"
            >
              임시 저장
            </Button>
            {isReviewStep ? (
              <PublishDialog
                isPublishing={draftSave.isSaving || isPublishing}
                onPublish={handlePublish}
              />
            ) : (
              <Button
                size="m"
                disabled={(!canGoNext && !isFormStep) || !draftSave.canSave || draftSave.isSaving}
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
        <PostingFormStep
          control={control}
          positionNames={positionNames}
          issueReveal={issueReveal}
        />
      )}
      {isReviewStep && (
        <PostingReviewStep
          values={getValues()}
          hasInterview={hasInterview}
          organizationId={currentOrganizationId}
          onEditStep={handleEditStep}
        />
      )}
      <LeaveConfirmDialog shouldConfirm={hasUnsavedChanges} />
    </div>
  )
}

type PostingCreateHeaderProps = {
  title: string
  steps: readonly PostingCreateStep[]
  stepIndex: number
  stepSelection: ComponentProps<typeof StepList>['stepSelection']
  // 게시된 공고 수정은 임시 저장이 없어 생략
  saveState?: ComponentProps<typeof SaveStatus>
  // 임시 저장·다음(검토 단계는 게시) 버튼
  actions: ReactNode
}

// 스크롤해도 제목·단계 목록이 보이도록 상단 고정
function PostingCreateHeader({
  title,
  steps,
  stepIndex,
  stepSelection,
  saveState,
  actions,
}: PostingCreateHeaderProps) {
  const stickyHeaderRef = useRef<HTMLDivElement>(null)
  useStickyTopBarHeight(stickyHeaderRef)

  return (
    // 오른쪽 배경 연장은 설정 패널 그림자(블러 24px) 가림
    <StickyTopBar className="-mb-gap-xl shadow-[24px_0_0_var(--background-color-layer-default)] after:shadow-[24px_0_0_var(--background-color-layer-default)]">
      <div ref={stickyHeaderRef} className="flex flex-col gap-gap-xl pb-gap-xl">
        <PageHeader
          title={title}
          actions={<div className="flex items-center gap-gap-m">{actions}</div>}
        />
        <div className="flex items-center justify-between gap-gap-l">
          <StepList
            label={`${title} 단계`}
            steps={steps}
            currentIndex={stepIndex}
            stepSelection={stepSelection}
          />
          {saveState && <SaveStatus {...saveState} />}
        </div>
      </div>
    </StickyTopBar>
  )
}

export { PostingCreateForm, PostingCreateHeader }
