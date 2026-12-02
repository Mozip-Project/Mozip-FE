import { describe, expect, it } from 'vitest'
import { EMPTY_POSTING_CREATE } from '@/features/posting/schemas/postingCreateValues'
import {
  getInitialFurthestIndex,
  getPostingCreateSteps,
  isStepComplete,
  getFirstPublishErrorStepId,
} from './postingCreateSteps'

describe('getPostingCreateSteps', () => {
  it('면접을 보면 면접 시간 설정을 포함한 6단계', () => {
    expect(getPostingCreateSteps(true).map((step) => step.label)).toEqual([
      '공고 정보',
      '모집 일정',
      '모집 방식',
      '지원서 양식',
      '면접 시간 설정',
      '검토 및 게시',
    ])
  })

  it('면접을 보지 않으면 면접 시간 설정을 뺀 5단계', () => {
    const steps = getPostingCreateSteps(false)

    expect(steps).toHaveLength(5)
    expect(steps.map((step) => step.id)).not.toContain('interview')
  })
})

describe('isStepComplete', () => {
  it('검토 단계처럼 검사할 스키마가 없으면 통과', () => {
    expect(isStepComplete('review', EMPTY_POSTING_CREATE, false)).toBe(true)
  })

  it('입력 단계는 그 단계 스키마로 검사', () => {
    expect(isStepComplete('info', EMPTY_POSTING_CREATE, false)).toBe(false)
    expect(
      isStepComplete('method', { ...EMPTY_POSTING_CREATE, recruitType: 'integrated' }, false),
    ).toBe(true)
  })
})

describe('getInitialFurthestIndex', () => {
  it('처음 통과하지 못한 단계까지 열기', () => {
    expect(getInitialFurthestIndex(getPostingCreateSteps(false), EMPTY_POSTING_CREATE, false)).toBe(
      0,
    )
  })

  it('모든 단계가 통과하면 마지막 단계까지 열기', () => {
    const steps = getPostingCreateSteps(false).filter(
      ({ id }) => id === 'method' || id === 'review',
    )
    const values = { ...EMPTY_POSTING_CREATE, recruitType: 'integrated' as const }

    expect(getInitialFurthestIndex(steps, values, false)).toBe(1)
  })

  it('비면접 공고는 서버에 저장되지 않는 발표일이 비어 있어도 모집 기간이 있으면 모집 일정 통과', () => {
    const steps = getPostingCreateSteps(false).filter(
      ({ id }) => id === 'schedule' || id === 'review',
    )
    const values = {
      ...EMPTY_POSTING_CREATE,
      recruitStartDate: '2026-10-01',
      recruitEndDate: '2026-10-08',
    }

    expect(getInitialFurthestIndex(steps, values, false)).toBe(1)
    expect(getInitialFurthestIndex(steps, { ...values, recruitEndDate: null }, false)).toBe(0)
    // 단계 이동 검사는 발표일을 그대로 요구
    expect(isStepComplete('schedule', values, false)).toBe(false)
  })

  it('면접 공고는 면접 날짜 기간을 정하는 발표일이 없으면 모집 일정에서 멈춤', () => {
    const steps = getPostingCreateSteps(true).filter(
      ({ id }) => id === 'schedule' || id === 'review',
    )
    const values = {
      ...EMPTY_POSTING_CREATE,
      recruitStartDate: '2026-10-01',
      recruitEndDate: '2026-10-08',
    }

    expect(getInitialFurthestIndex(steps, values, true)).toBe(0)
  })
})

const INTERVIEW_STEP_IDS = getPostingCreateSteps(true).map(({ id }) => id)
const NO_INTERVIEW_STEP_IDS = getPostingCreateSteps(false).map(({ id }) => id)

function fieldError(field: string) {
  return { field, message: '확인해 주세요' }
}

describe('getFirstPublishErrorStepId', () => {
  it('서버 단계를 화면 단계로 바꾸고 화면 순서상 가장 앞 단계', () => {
    expect(
      getFirstPublishErrorStepId(
        [fieldError('questionsStep'), fieldError('positionsStep')],
        INTERVIEW_STEP_IDS,
      ),
    ).toBe('method')
    expect(getFirstPublishErrorStepId([fieldError('basicStep')], INTERVIEW_STEP_IDS)).toBe('info')
  })

  it('면접 단계가 없는 공고의 면접 오류나 알 수 없는 값은 null', () => {
    expect(getFirstPublishErrorStepId([fieldError('interviewStep')], NO_INTERVIEW_STEP_IDS)).toBe(
      null,
    )
    expect(getFirstPublishErrorStepId([fieldError('unknown')], INTERVIEW_STEP_IDS)).toBe(null)
    expect(getFirstPublishErrorStepId([], INTERVIEW_STEP_IDS)).toBe(null)
  })
})
