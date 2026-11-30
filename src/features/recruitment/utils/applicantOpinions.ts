import type { DocumentResult, EvaluatorOpinion } from '@/features/recruitment/types'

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

function getQuestionAverages(evaluators: readonly EvaluatorOpinion[], questionCount: number) {
  return Array.from({ length: questionCount }, (_, index) => {
    const scores = evaluators.flatMap(({ scores }) => scores[index] ?? [])
    return scores.length === 0
      ? null
      : scores.reduce((sum, score) => sum + score, 0) / scores.length
  })
}

function countOpinions(evaluators: readonly EvaluatorOpinion[]) {
  const counts: Record<DocumentResult, number> = { pass: 0, hold: 0, fail: 0 }
  evaluators.forEach(({ opinion }) => {
    counts[opinion] += 1
  })
  return counts
}

function filterEvaluatorsByOpinion(evaluators: readonly EvaluatorOpinion[], filter: OpinionFilter) {
  return filter === 'all' ? evaluators : evaluators.filter(({ opinion }) => opinion === filter)
}

export { countOpinions, filterEvaluatorsByOpinion, getQuestionAverages, getScoreTone, isLowAverage }
export type { OpinionFilter, ScoreTone }
