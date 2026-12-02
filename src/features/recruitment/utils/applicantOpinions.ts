import type { DocumentResult, EvaluatorOpinion } from '@/features/recruitment/types/documentResult'

const HIGH_SCORE_MIN = 4
const LOW_SCORE_MAX = 2
// 평균은 소수라 이 값 미만이면 낮은 점수
const LOW_AVERAGE_BELOW = 3

type ScoreTone = 'high' | 'low' | 'none'

type OpinionFilter = DocumentResult | 'all'

function getScoreTone(score: number): ScoreTone {
  if (score >= HIGH_SCORE_MIN) {
    return 'high'
  }
  return score <= LOW_SCORE_MAX ? 'low' : 'none'
}

function isLowAverage(average: number) {
  return average < LOW_AVERAGE_BELOW
}

function isAllEvaluated(evaluators: readonly EvaluatorOpinion[]) {
  return evaluators.every(({ evaluation }) => evaluation !== null)
}

function countEvaluated(evaluators: readonly EvaluatorOpinion[]) {
  return evaluators.filter(({ evaluation }) => evaluation !== null).length
}

// 평가 전 운영진은 빼고 계산
function getQuestionAverages(evaluators: readonly EvaluatorOpinion[], questionCount: number) {
  return Array.from({ length: questionCount }, (_, index) => {
    const scores = evaluators.flatMap(({ evaluation }) => evaluation?.scores[index] ?? [])
    return scores.length === 0
      ? null
      : scores.reduce((sum, score) => sum + score, 0) / scores.length
  })
}

function countOpinions(evaluators: readonly EvaluatorOpinion[]) {
  const counts: Record<DocumentResult, number> = { pass: 0, hold: 0, fail: 0 }
  evaluators.forEach(({ evaluation }) => {
    if (evaluation) {
      counts[evaluation.opinion] += 1
    }
  })
  return counts
}

// 평가 전 운영진은 전체에서만 맨 아래
function filterEvaluatorsByOpinion(evaluators: readonly EvaluatorOpinion[], filter: OpinionFilter) {
  if (filter !== 'all') {
    return evaluators.filter(({ evaluation }) => evaluation?.opinion === filter)
  }
  return [
    ...evaluators.filter(({ evaluation }) => evaluation !== null),
    ...evaluators.filter(({ evaluation }) => evaluation === null),
  ]
}

export {
  countEvaluated,
  countOpinions,
  filterEvaluatorsByOpinion,
  getQuestionAverages,
  getScoreTone,
  isAllEvaluated,
  isLowAverage,
}
export type { OpinionFilter, ScoreTone }
