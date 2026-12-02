import { describe, expect, it } from 'vitest'
import type { DocumentResult, EvaluatorOpinion } from '@/features/recruitment/types/documentResult'
import {
  countEvaluated,
  countOpinions,
  filterEvaluatorsByOpinion,
  getQuestionAverages,
  getScoreTone,
  isAllEvaluated,
  isLowAverage,
} from './applicantOpinions'

function createEvaluator(id: string, scores: number[], opinion: DocumentResult): EvaluatorOpinion {
  return {
    id,
    name: `운영진${id}`,
    teamName: null,
    evaluation: {
      scores,
      averageScore: 0,
      opinion,
      memo: null,
      evaluatedAt: '2026-10-14T21:30:00+09:00',
    },
  }
}

function createPendingEvaluator(id: string): EvaluatorOpinion {
  return { id, name: `운영진${id}`, teamName: null, evaluation: null }
}

const EVALUATORS = [
  createEvaluator('1', [4, 3, 4], 'pass'),
  createEvaluator('2', [3, 3, 3], 'hold'),
  createEvaluator('3', [3, 2, 4], 'hold'),
]

const WITH_PENDING = [
  createEvaluator('1', [4, 3, 4], 'pass'),
  createPendingEvaluator('2'),
  createEvaluator('3', [3, 2, 4], 'hold'),
]

describe('getScoreTone', () => {
  it('4점 이상은 높음, 2점 이하는 낮음, 3점은 표시 없음', () => {
    expect([5, 4, 3, 2, 1].map(getScoreTone)).toEqual(['high', 'high', 'none', 'low', 'low'])
  })
})

describe('isLowAverage', () => {
  it('평균은 3.0 미만만 낮음', () => {
    expect([2.7, 2.99, 3, 3.7].map(isLowAverage)).toEqual([true, true, false, false])
  })
})

describe('isAllEvaluated · countEvaluated', () => {
  it('평가 전 운영진이 있으면 전원 평가 전, 평가한 수만 셈', () => {
    expect(isAllEvaluated(EVALUATORS)).toBe(true)
    expect(isAllEvaluated(WITH_PENDING)).toBe(false)
    expect(countEvaluated(WITH_PENDING)).toBe(2)
  })
})

describe('getQuestionAverages', () => {
  it('문항마다 운영진 점수 평균', () => {
    const averages = getQuestionAverages(EVALUATORS, 3)

    expect(averages.map((average) => average?.toFixed(1))).toEqual(['3.3', '2.7', '3.7'])
  })

  it('평가 전 운영진은 평균에서 빠짐', () => {
    const averages = getQuestionAverages(WITH_PENDING, 3)

    expect(averages.map((average) => average?.toFixed(1))).toEqual(['3.5', '2.5', '4.0'])
  })

  it('점수가 없는 문항은 null', () => {
    expect(getQuestionAverages([createPendingEvaluator('1')], 2)).toEqual([null, null])
  })
})

describe('countOpinions', () => {
  it('의견별 운영진 수, 없는 의견과 평가 전은 0', () => {
    expect(countOpinions(EVALUATORS)).toEqual({ pass: 1, hold: 2, fail: 0 })
    expect(countOpinions(WITH_PENDING)).toEqual({ pass: 1, hold: 1, fail: 0 })
  })
})

describe('filterEvaluatorsByOpinion', () => {
  it('전체는 평가 전 운영진을 맨 아래로, 의견을 고르면 그 의견만', () => {
    expect(filterEvaluatorsByOpinion(WITH_PENDING, 'all').map(({ id }) => id)).toEqual([
      '1',
      '3',
      '2',
    ])
    expect(filterEvaluatorsByOpinion(WITH_PENDING, 'hold').map(({ id }) => id)).toEqual(['3'])
    expect(filterEvaluatorsByOpinion(WITH_PENDING, 'fail')).toEqual([])
  })
})
