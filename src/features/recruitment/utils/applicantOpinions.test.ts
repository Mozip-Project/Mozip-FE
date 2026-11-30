import { describe, expect, it } from 'vitest'
import type { DocumentResult, EvaluatorOpinion } from '@/features/recruitment/types'
import {
  countOpinions,
  filterEvaluatorsByOpinion,
  getQuestionAverages,
  getScoreTone,
  isLowAverage,
} from './applicantOpinions'

function createEvaluator(id: string, scores: number[], opinion: DocumentResult): EvaluatorOpinion {
  return {
    id,
    name: `운영진${id}`,
    teamName: null,
    scores,
    averageScore: 0,
    opinion,
    memo: null,
    evaluatedAt: '2026-10-14T21:30:00+09:00',
  }
}

const EVALUATORS = [
  createEvaluator('1', [4, 3, 4], 'pass'),
  createEvaluator('2', [3, 3, 3], 'hold'),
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

describe('getQuestionAverages', () => {
  it('문항마다 운영진 점수 평균', () => {
    const averages = getQuestionAverages(EVALUATORS, 3)

    expect(averages.map((average) => average?.toFixed(1))).toEqual(['3.3', '2.7', '3.7'])
  })

  it('점수가 없는 문항은 null', () => {
    expect(getQuestionAverages([], 2)).toEqual([null, null])
  })
})

describe('countOpinions', () => {
  it('의견별 운영진 수, 없는 의견은 0', () => {
    expect(countOpinions(EVALUATORS)).toEqual({ pass: 1, hold: 2, fail: 0 })
  })
})

describe('filterEvaluatorsByOpinion', () => {
  it('전체는 그대로, 의견을 고르면 그 의견만', () => {
    expect(filterEvaluatorsByOpinion(EVALUATORS, 'all')).toHaveLength(3)
    expect(filterEvaluatorsByOpinion(EVALUATORS, 'hold').map(({ id }) => id)).toEqual(['2', '3'])
    expect(filterEvaluatorsByOpinion(EVALUATORS, 'fail')).toEqual([])
  })
})
