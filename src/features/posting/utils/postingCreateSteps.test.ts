import { describe, expect, it } from 'vitest'
import { EMPTY_POSTING_CREATE } from '@/features/posting/schemas/postingCreateValues'
import {
  getInitialFurthestIndex,
  getPostingCreateSteps,
  isStepComplete,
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
})
