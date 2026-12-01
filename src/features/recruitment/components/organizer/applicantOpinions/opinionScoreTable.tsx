import { useRef } from 'react'
import { ScrollBar } from '@/components/ui/ScrollBar/scrollBar'
import {
  DOCUMENT_RESULTS,
  type DocumentResult,
  type EvaluatorOpinion,
  type OpinionQuestion,
} from '@/features/recruitment/types/documentResult'
import {
  countEvaluated,
  countOpinions,
  getQuestionAverages,
  getScoreTone,
  isLowAverage,
  type ScoreTone,
} from '@/features/recruitment/utils/applicantOpinions'
import { useElementWidth } from '@/hooks/useElementWidth'
import { useScrollThumb } from '@/hooks/useScrollThumb'
import { cn } from '@/lib/utils'
import { EvaluatorOpinionBadge } from './evaluatorOpinionBadge'

// 문항 열이 이보다 좁아지면 문항 열만 가로 스크롤
const QUESTION_MIN_WIDTH_PX = 80
// 평가자(왼쪽 여백 포함) 216 + 평균 80 + 의견(오른쪽 여백 포함) 120
const FIXED_COLUMNS_WIDTH_PX = 416
// 스크롤할 때 평가자 열이 176으로 줄어든 고정 열 합
const SCROLL_FIXED_COLUMNS_WIDTH_PX = 376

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

type RowSection = 'head' | 'body' | 'foot'

// 고정 열은 스크롤되는 문항 칸을 가리도록 행과 같은 배경
const SECTION_BACKGROUND_CLASS = {
  head: 'bg-neutral-weak',
  body: 'bg-layer-default',
  foot: 'bg-neutral-weak',
} satisfies Record<RowSection, string>

const EMPTY_VALUE = '–'
const VALUE_CLASS = 'text-label1 font-semibold'
const CAPTION_CLASS = 'text-label2 font-medium text-neutral-subtle'
const BODY_CELL_CLASS = 'h-[45px] border-t border-neutral-subtle'

function getFixedCellClass(section: RowSection) {
  const background = SECTION_BACKGROUND_CLASS[section]
  return {
    name: cn('sticky left-0 z-1 pl-padding-m text-left', background),
    average: cn('sticky right-30 z-1 border-l border-neutral-subtle text-center', background),
    opinion: cn('sticky right-0 z-1 pr-padding-m text-center', background),
  }
}

type OpinionScoreTableProps = {
  questions: readonly OpinionQuestion[]
  evaluators: readonly EvaluatorOpinion[]
  averageScore: number | null
}

function OpinionScoreTable({ questions, evaluators, averageScore }: OpinionScoreTableProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const width = useElementWidth(scrollRef)
  const isScrollMode =
    width !== null && questions.length * QUESTION_MIN_WIDTH_PX > width - FIXED_COLUMNS_WIDTH_PX
  const thumb = useScrollThumb(scrollRef, `${questions.length}-${isScrollMode}`, {
    fixedWidthPx: isScrollMode ? SCROLL_FIXED_COLUMNS_WIDTH_PX : 0,
  })

  const questionAverages = getQuestionAverages(evaluators, questions.length)
  const opinionCounts = countOpinions(evaluators)
  const opinionSummary =
    countEvaluated(evaluators) === 0
      ? EMPTY_VALUE
      : DOCUMENT_RESULTS.map(
          (result) => `${OPINION_SHORT_LABEL[result]} ${opinionCounts[result]}`,
        ).join(' · ')
  const head = getFixedCellClass('head')
  const body = getFixedCellClass('body')
  const foot = getFixedCellClass('foot')

  return (
    <div className="flex flex-col gap-gap-m">
      <div className="relative">
        <div
          ref={scrollRef}
          role="region"
          aria-label="문항별 점수 표"
          tabIndex={thumb.hasOverflow ? 0 : undefined}
          className="[scrollbar-width:none] overflow-x-auto outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring focus-visible:outline-solid [&::-webkit-scrollbar]:hidden"
        >
          <table
            className={cn(
              'table-fixed border-separate border-spacing-0 bg-layer-default',
              isScrollMode ? 'w-max min-w-full' : 'w-full',
            )}
          >
            <colgroup>
              <col className={isScrollMode ? 'w-44' : 'w-54'} />
              {questions.map(({ id }) => (
                <col key={id} className={isScrollMode ? 'w-20' : undefined} />
              ))}
              <col className="w-20" />
              <col className="w-30" />
            </colgroup>
            <thead>
              <tr className="h-12">
                <th scope="col" className={cn(head.name, CAPTION_CLASS)}>
                  평가자
                </th>
                {questions.map(({ id, number, title }) => (
                  <th
                    key={id}
                    scope="col"
                    className="bg-neutral-weak text-center text-label2 font-medium whitespace-nowrap"
                  >
                    <span className="block text-neutral-muted">Q{number}</span>
                    <span className="block truncate text-neutral-subtle">{title}</span>
                  </th>
                ))}
                <th scope="col" className={cn(head.average, CAPTION_CLASS)}>
                  평균
                </th>
                <th scope="col" className={cn(head.opinion, CAPTION_CLASS)}>
                  의견
                </th>
              </tr>
            </thead>
            <tbody>
              {evaluators.map(({ id, name, teamName, evaluation }) => (
                <tr key={id}>
                  <th scope="row" className={cn(body.name, BODY_CELL_CLASS, 'font-medium')}>
                    <span className="flex items-center gap-gap-s">
                      <span className="truncate text-label1 text-neutral">{name}</span>
                      {teamName && (
                        <span className="shrink-0 text-caption1 text-neutral-subtle">
                          {teamName}
                        </span>
                      )}
                    </span>
                  </th>
                  {questions.map(({ id: questionId }, index) => (
                    <td key={questionId} className={cn(BODY_CELL_CLASS, 'text-center')}>
                      <ScoreCell score={evaluation?.scores[index]} />
                    </td>
                  ))}
                  <td
                    className={cn(
                      body.average,
                      BODY_CELL_CLASS,
                      VALUE_CLASS,
                      evaluation ? 'text-neutral' : 'text-neutral-muted',
                    )}
                  >
                    {evaluation?.averageScore?.toFixed(1) ?? EMPTY_VALUE}
                  </td>
                  <td className={cn(body.opinion, BODY_CELL_CLASS)}>
                    <EvaluatorOpinionBadge evaluation={evaluation} />
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="h-11">
                <th scope="row" className={cn(foot.name, CAPTION_CLASS)}>
                  문항 평균
                </th>
                {questions.map(({ id }, index) => {
                  const average = questionAverages[index] ?? null
                  return (
                    <td
                      key={id}
                      className={cn(
                        'bg-neutral-weak text-center',
                        VALUE_CLASS,
                        getAverageColorClass(average),
                      )}
                    >
                      {average?.toFixed(1) ?? EMPTY_VALUE}
                    </td>
                  )
                })}
                <td className={cn(foot.average, VALUE_CLASS, 'text-neutral')}>
                  {averageScore?.toFixed(1) ?? EMPTY_VALUE}
                </td>
                <td className={cn(foot.opinion, CAPTION_CLASS, 'whitespace-nowrap')}>
                  {opinionSummary}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
        {/* 문항 열이 오른쪽에 더 있을 때만 끝을 흐리게 */}
        {thumb.hasOverflow && !thumb.isAtEnd && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-[201px] z-1 w-8 bg-linear-to-r from-transparent to-static-white/95"
          />
        )}
      </div>
      {thumb.hasOverflow && (
        <ScrollBar
          scrollRef={scrollRef}
          thumb={thumb}
          className="mr-[201px] ml-[177px] rounded-full"
          thumbClassName="rounded-full bg-(--border-color-neutral-muted)"
        />
      )}
    </div>
  )
}

function getAverageColorClass(average: number | null) {
  if (average === null) {
    return 'text-neutral-muted'
  }
  return isLowAverage(average) ? 'text-warning' : 'text-neutral'
}

// 평가 전이면 점수 대신 –
function ScoreCell({ score }: { score: number | null | undefined }) {
  return (
    <span
      className={cn(
        'inline-flex h-8 w-12 items-center justify-center rounded-m',
        VALUE_CLASS,
        score == null ? 'text-neutral-muted' : SCORE_TONE_CLASS[getScoreTone(score)],
      )}
    >
      {score ?? EMPTY_VALUE}
    </span>
  )
}

export { OpinionScoreTable }
