import type { PostingCreateValues } from '@/features/posting/schemas/postingCreateValues'
import { postingFormSchema } from '@/features/posting/schemas/postingFormSchema'
import { postingInfoSchema } from '@/features/posting/schemas/postingInfoSchema'
import { postingInterviewSchema } from '@/features/posting/schemas/postingInterviewSchema'
import { postingMethodSchema } from '@/features/posting/schemas/postingMethodSchema'
import {
  getPostingScheduleSchema,
  getSavedPostingScheduleSchema,
} from '@/features/posting/schemas/postingScheduleSchema'
import type { ApiFieldError } from '@/lib/apiError'
import type { DraftStepId } from './postingDraftInput'

const POSTING_CREATE_STEPS = [
  { id: 'info', label: '공고 정보' },
  { id: 'schedule', label: '모집 일정' },
  { id: 'method', label: '모집 방식' },
  { id: 'form', label: '지원서 양식' },
  { id: 'interview', label: '면접 시간 설정' },
  { id: 'review', label: '검토 및 게시' },
] as const

type PostingCreateStep = (typeof POSTING_CREATE_STEPS)[number]

// 검토 단계에서 수정 버튼으로 돌아갈 수 있는 단계
type EditableStepId = Extract<PostingCreateStep['id'], 'info' | 'schedule' | 'method' | 'form'>

function getPostingCreateSteps(hasInterview: boolean): PostingCreateStep[] {
  return hasInterview
    ? [...POSTING_CREATE_STEPS]
    : POSTING_CREATE_STEPS.filter((step) => step.id !== 'interview')
}

// 검토 단계는 입력이 없어 검증 대상 없음
function getStepSchema(stepId: PostingCreateStep['id'] | undefined, hasInterview: boolean) {
  switch (stepId) {
    case 'info':
      return postingInfoSchema
    case 'schedule':
      return getPostingScheduleSchema(hasInterview)
    case 'method':
      return postingMethodSchema
    case 'form':
      return postingFormSchema
    case 'interview':
      return postingInterviewSchema
    case 'review':
    case undefined:
      return null
  }
}

// 검사할 스키마가 없는 단계는 통과, 작성 중인 일부 값도 스키마로 검사하므로 형태를 묻지 않음
function isStepComplete(
  stepId: PostingCreateStep['id'] | undefined,
  values: unknown,
  hasInterview: boolean,
) {
  return getStepSchema(stepId, hasInterview)?.safeParse(values).success ?? true
}

// 모집 일정은 저장 안 되는 발표일을 빼고 검사
function isSavedStepComplete(
  stepId: PostingCreateStep['id'],
  values: PostingCreateValues,
  hasInterview: boolean,
) {
  if (stepId === 'schedule') {
    return getSavedPostingScheduleSchema(hasInterview).safeParse(values).success
  }
  return isStepComplete(stepId, values, hasInterview)
}

// 이어서 작성할 때 탭으로 갈 수 있는 단계: 저장된 값이 처음 막히는 단계까지
function getInitialFurthestIndex(
  steps: readonly PostingCreateStep[],
  values: PostingCreateValues,
  hasInterview: boolean,
) {
  const firstIncompleteIndex = steps.findIndex(
    ({ id }) => !isSavedStepComplete(id, values, hasInterview),
  )
  return firstIncompleteIndex === -1 ? steps.length - 1 : firstIncompleteIndex
}

// 게시 검사 실패(POSTING_400)의 fieldErrors.field가 가리키는 서버 단계를 화면 단계로
// 서버 기본 정보 단계는 모집 기간도 포함하지만 화면 첫 단계로 안내
const PUBLISH_ERROR_STEP: Partial<Record<string, DraftStepId>> = {
  basicStep: 'info',
  positionsStep: 'method',
  interviewStep: 'interview',
  questionsStep: 'form',
}

// 화면 단계 순서상 가장 앞의 실패 단계, 알 수 없는 값만 있으면 null
function getFirstPublishErrorStepId(
  fieldErrors: readonly ApiFieldError[],
  stepIds: readonly PostingCreateStep['id'][],
) {
  const errorStepIds = fieldErrors.flatMap(({ field }) => {
    const stepId = PUBLISH_ERROR_STEP[field]
    return stepId && stepIds.includes(stepId) ? [stepId] : []
  })
  return errorStepIds.toSorted((a, b) => stepIds.indexOf(a) - stepIds.indexOf(b))[0] ?? null
}

export {
  getFirstPublishErrorStepId,
  getInitialFurthestIndex,
  getPostingCreateSteps,
  isStepComplete,
}
export type { EditableStepId, PostingCreateStep }
