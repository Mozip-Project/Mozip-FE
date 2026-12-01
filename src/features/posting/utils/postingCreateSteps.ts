import type { PostingCreateValues } from '@/features/posting/schemas/postingCreateValues'
import { postingFormSchema } from '@/features/posting/schemas/postingFormSchema'
import { postingInfoSchema } from '@/features/posting/schemas/postingInfoSchema'
import { postingInterviewSchema } from '@/features/posting/schemas/postingInterviewSchema'
import { postingMethodSchema } from '@/features/posting/schemas/postingMethodSchema'
import { getPostingScheduleSchema } from '@/features/posting/schemas/postingScheduleSchema'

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

// 이어서 작성할 때 탭으로 갈 수 있는 단계: 입력 조건을 처음 통과하지 못한 단계까지
function getInitialFurthestIndex(
  steps: readonly PostingCreateStep[],
  values: PostingCreateValues,
  hasInterview: boolean,
) {
  const firstIncompleteIndex = steps.findIndex(
    ({ id }) => !isStepComplete(id, values, hasInterview),
  )
  return firstIncompleteIndex === -1 ? steps.length - 1 : firstIncompleteIndex
}

export { getInitialFurthestIndex, getPostingCreateSteps, isStepComplete }
export type { EditableStepId, PostingCreateStep }
