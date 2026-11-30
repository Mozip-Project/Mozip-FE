import {
  DOCUMENT_RESULTS,
  type DocumentResult,
  type EvaluatorOpinion,
} from '@/features/recruitment/types'
import {
  countOpinions,
  getQuestionAverages,
  getScoreTone,
  isLowAverage,
  type ScoreTone,
} from '@/features/recruitment/utils/applicantOpinions'
import { cn } from '@/lib/utils'
import { DocumentResultBadge } from '../documentResult/documentResultControls'

const SCORE_TONE_CLASS = {
  high: 'bg-brand-weak text-neutral',
  low: 'bg-warning-weak text-warning',
  none: 'text-neutral',
} satisfies Record<ScoreTone, string>

const OPINION_SHORT_LABEL = {
  pass: '합',
  hold: '보',
  fail: '불',
} satisfies Record<DocumentResult, string>

const ROW_CLASS = 'h-11 border-t border-neutral-subtle'
const NAME_CELL_CLASS = 'pl-padding-m text-left'
const AVERAGE_CELL_CLASS = 'border-l border-neutral-subtle text-center'
const OPINION_CELL_CLASS = 'pr-padding-m text-center'
const VALUE_CLASS = 'text-label1 font-semibold'
const CAPTION_CLASS = 'text-label2 font-medium text-neutral-subtle'

type OpinionScoreTableProps = {
  questions: readonly { id: string; title: string }[]
  evaluators: readonly EvaluatorOpinion[]
  averageScore: number
}

function OpinionScoreTable({ questions, evaluators, averageScore }: OpinionScoreTableProps) {
  const questionAverages = getQuestionAverages(evaluators, questions.length)
  const opinionCounts = countOpinions(evaluators)
  const opinionSummary = DOCUMENT_RESULTS.map(
    (result) => `${OPINION_SHORT_LABEL[result]} ${opinionCounts[result]}`,
  ).join(' · ')

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] table-fixed bg-layer-default">
        <colgroup>
          <col className="w-54" />
          {questions.map(({ id }) => (
            <col key={id} />
          ))}
          <col className="w-20" />
          <col className="w-30" />
        </colgroup>
        <thead className="bg-neutral-weak">
          <tr className="h-12">
            <th scope="col" className={cn(NAME_CELL_CLASS, CAPTION_CLASS)}>
              평가자
            </th>
            {questions.map(({ id, title }, index) => (
              <th key={id} scope="col" className="text-center text-label2 font-medium">
                <span className="block text-neutral-muted">Q{index + 1}</span>
                <span className="block truncate text-neutral-subtle">{title}</span>
              </th>
            ))}
            <th scope="col" className={cn(AVERAGE_CELL_CLASS, CAPTION_CLASS)}>
              평균
            </th>
            <th scope="col" className={cn(OPINION_CELL_CLASS, CAPTION_CLASS)}>
              의견
            </th>
          </tr>
        </thead>
        <tbody>
          {evaluators.map(
            ({ id, name, teamName, scores, averageScore: evaluatorAverage, opinion }) => (
              <tr key={id} className={ROW_CLASS}>
                <th scope="row" className={cn(NAME_CELL_CLASS, 'font-medium')}>
                  <span className="flex items-center gap-gap-s">
                    <span className="truncate text-label1 text-neutral">{name}</span>
                    {teamName && (
                      <span className="shrink-0 text-caption1 text-neutral-subtle">{teamName}</span>
                    )}
                  </span>
                </th>
                {questions.map(({ id: questionId }, index) => (
                  <td key={questionId} className="text-center">
                    <ScoreCell score={scores[index]} />
                  </td>
                ))}
                <td className={cn(AVERAGE_CELL_CLASS, VALUE_CLASS, 'text-neutral')}>
                  {evaluatorAverage.toFixed(1)}
                </td>
                <td className={OPINION_CELL_CLASS}>
                  <DocumentResultBadge result={opinion} />
                </td>
              </tr>
            ),
          )}
        </tbody>
        <tfoot className="bg-neutral-weak">
          <tr className="h-11">
            <th scope="row" className={cn(NAME_CELL_CLASS, CAPTION_CLASS)}>
              문항 평균
            </th>
            {questions.map(({ id }, index) => {
              const average = questionAverages[index] ?? null
              return (
                <td
                  key={id}
                  className={cn(
                    'text-center',
                    VALUE_CLASS,
                    average !== null && isLowAverage(average) ? 'text-warning' : 'text-neutral',
                  )}
                >
                  {average?.toFixed(1) ?? '–'}
                </td>
              )
            })}
            <td className={cn(AVERAGE_CELL_CLASS, VALUE_CLASS, 'text-neutral')}>
              {averageScore.toFixed(1)}
            </td>
            <td className={cn(OPINION_CELL_CLASS, CAPTION_CLASS, 'whitespace-nowrap')}>
              {opinionSummary}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}

function ScoreCell({ score }: { score: number | undefined }) {
  if (score === undefined) {
    return <span className={cn(VALUE_CLASS, 'text-neutral-subtle')}>–</span>
  }
  return (
    <span
      className={cn(
        'inline-flex h-8 w-12 items-center justify-center rounded-m',
        VALUE_CLASS,
        SCORE_TONE_CLASS[getScoreTone(score)],
      )}
    >
      {score}
    </span>
  )
}

export { OpinionScoreTable }
