import { renderHook } from '@testing-library/react'
import { useForm } from 'react-hook-form'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  EMPTY_POSTING_CREATE,
  type PostingCreateValues,
} from '@/features/posting/schemas/postingCreateValues'
import { getPostingCreateSteps } from '@/features/posting/utils/postingCreateSteps'
import { createQuestion } from '@/features/posting/utils/postingQuestions'
import { usePostingStepTransition } from './usePostingStepTransition'

const showToast = vi.fn()

vi.mock('@/providers/toastProvider', () => ({ useToast: () => ({ showToast }) }))

const STEPS = getPostingCreateSteps(true)
const FORM_INDEX = STEPS.findIndex(({ id }) => id === 'form')
const INTERVIEW_INDEX = STEPS.findIndex(({ id }) => id === 'interview')
const METHOD_INDEX = STEPS.findIndex(({ id }) => id === 'method')

// 발표일 사이(10/19~10/26)만 면접 기간
const SCHEDULE_VALUES = {
  documentResultDate: '2026-10-18',
  finalResultDate: '2026-10-27',
  interviewDates: ['2026-10-15', '2026-10-20', '2026-10-22'],
  interviewSlots: ['2026-10-15T10:00', '2026-10-20T10:00', '2026-10-22T14:00'],
} satisfies Partial<PostingCreateValues>

function renderTransition(
  initialStepIndex: number,
  defaultValues: Partial<PostingCreateValues> = {},
) {
  const onStepEnter = vi.fn()
  const view = renderHook(
    ({ requestedStepIndex }) => {
      const form = useForm<PostingCreateValues>({
        defaultValues: { ...EMPTY_POSTING_CREATE, ...defaultValues },
      })
      const stepIndex = usePostingStepTransition({
        steps: STEPS,
        requestedStepIndex,
        getValues: form.getValues,
        setValue: form.setValue,
        onStepEnter,
      })
      return { stepIndex, getValues: form.getValues }
    },
    { initialProps: { requestedStepIndex: initialStepIndex } },
  )
  return { ...view, onStepEnter }
}

describe('usePostingStepTransition', () => {
  beforeEach(() => {
    showToast.mockClear()
    vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
  })

  it('처음 열 때는 불러온 값을 정리하지 않고 들어온 단계만 알림', () => {
    const { result, onStepEnter } = renderTransition(INTERVIEW_INDEX, SCHEDULE_VALUES)

    expect(result.current.stepIndex).toBe(INTERVIEW_INDEX)
    expect(result.current.getValues('interviewDates')).toEqual(SCHEDULE_VALUES.interviewDates)
    expect(onStepEnter).toHaveBeenCalledWith('interview')
  })

  it('지원서 양식으로 넘어가면 포지션 수만큼 문항 묶음을 맞추고 기본 문항 추가를 안내', () => {
    const { result, rerender } = renderTransition(METHOD_INDEX, {
      recruitType: 'position',
      positions: [{ name: '디자인' }, { name: '개발' }],
    })

    rerender({ requestedStepIndex: FORM_INDEX })

    expect(result.current.stepIndex).toBe(FORM_INDEX)
    expect(result.current.getValues('questionSets')).toHaveLength(2)
    expect(showToast).toHaveBeenCalledTimes(1)
  })

  it('문항 묶음이 이미 충분하면 남는 묶음만 지우고 안내하지 않음', () => {
    const questionSets = [
      { questions: [createQuestion('text')] },
      { questions: [createQuestion('text')] },
    ]
    const { result, rerender } = renderTransition(METHOD_INDEX, {
      recruitType: 'integrated',
      questionSets,
    })

    rerender({ requestedStepIndex: FORM_INDEX })

    expect(result.current.getValues('questionSets')).toEqual([questionSets[0]])
    expect(showToast).not.toHaveBeenCalled()
  })

  it('면접 시간 설정으로 넘어가면 면접 기간 밖 날짜와 그 날의 칸을 지움', () => {
    const { result, rerender } = renderTransition(FORM_INDEX, SCHEDULE_VALUES)

    rerender({ requestedStepIndex: INTERVIEW_INDEX })

    expect(result.current.getValues('interviewDates')).toEqual(['2026-10-20', '2026-10-22'])
    expect(result.current.getValues('interviewSlots')).toEqual([
      '2026-10-20T10:00',
      '2026-10-22T14:00',
    ])
  })

  it('발표일이 비어 있으면 저장된 면접 시간을 지우지 않음', () => {
    const { result, rerender } = renderTransition(FORM_INDEX, {
      ...SCHEDULE_VALUES,
      documentResultDate: null,
      finalResultDate: null,
    })

    rerender({ requestedStepIndex: INTERVIEW_INDEX })

    expect(result.current.getValues('interviewDates')).toEqual(SCHEDULE_VALUES.interviewDates)
    expect(result.current.getValues('interviewSlots')).toEqual(SCHEDULE_VALUES.interviewSlots)
  })

  it('뒤 단계에서 앞 단계로 돌아갈 때는 정리하지 않음', () => {
    const { result, rerender, onStepEnter } = renderTransition(INTERVIEW_INDEX, SCHEDULE_VALUES)

    rerender({ requestedStepIndex: METHOD_INDEX })

    expect(result.current.stepIndex).toBe(METHOD_INDEX)
    expect(result.current.getValues('interviewDates')).toEqual(SCHEDULE_VALUES.interviewDates)
    expect(onStepEnter).toHaveBeenLastCalledWith('method')
  })
})
