import { useState } from 'react'
import { Avatar } from '@/components/ui/Avatar/avatar'
import { Chip } from '@/components/ui/Chip/chip'
import {
  DOCUMENT_RESULT_STATUS_LABEL,
  DOCUMENT_RESULTS,
  type EvaluatorOpinion,
} from '@/features/recruitment/types'
import {
  countOpinions,
  filterEvaluatorsByOpinion,
  type OpinionFilter,
} from '@/features/recruitment/utils/applicantOpinions'
import { formatSeoulDateTime } from '@/utils/date'
import { DocumentResultBadge } from '../documentResult/documentResultControls'

const OPINION_SUFFIX = ' 의견'

function EvaluatorMemoSection({ evaluators }: { evaluators: readonly EvaluatorOpinion[] }) {
  const [filter, setFilter] = useState<OpinionFilter>('all')
  const opinionCounts = countOpinions(evaluators)
  const filterOptions = [
    { value: 'all', label: `전체 ${evaluators.length}` },
    ...DOCUMENT_RESULTS.map((result) => ({
      value: result,
      label: `${DOCUMENT_RESULT_STATUS_LABEL[result]}${OPINION_SUFFIX} ${opinionCounts[result]}`,
    })),
  ] satisfies { value: OpinionFilter; label: string }[]

  return (
    <section aria-labelledby="evaluator-memo-title" className="flex flex-col gap-gap-m">
      <h2 id="evaluator-memo-title" className="text-body1 font-semibold text-neutral">
        운영진 메모
      </h2>
      <div role="group" aria-label="의견별 메모 보기" className="flex flex-wrap gap-gap-s">
        {filterOptions.map(({ value, label }) => (
          <Chip key={value} pressed={filter === value} onPressedChange={() => setFilter(value)}>
            {label}
          </Chip>
        ))}
      </div>
      {/* TODO: 고른 의견의 메모가 없을 때 화면 디자이너 확인 */}
      <ul className="grid grid-cols-2 items-start gap-gap-l">
        {filterEvaluatorsByOpinion(evaluators, filter).map((evaluator) => (
          <li key={evaluator.id}>
            <EvaluatorMemoCard evaluator={evaluator} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function EvaluatorMemoCard({ evaluator }: { evaluator: EvaluatorOpinion }) {
  const { name, teamName, opinion, memo, evaluatedAt } = evaluator

  return (
    <article className="flex flex-col gap-gap-m rounded-l border border-neutral-muted bg-layer-default p-padding-xl">
      <div className="flex items-center gap-gap-s">
        <div className="flex min-w-0 flex-1 items-center gap-gap-s">
          <Avatar size={28} />
          <span className="truncate text-label1 font-semibold text-neutral">{name}</span>
          {teamName && (
            <span className="shrink-0 text-label2 font-medium text-neutral-subtle">{teamName}</span>
          )}
        </div>
        <time
          dateTime={evaluatedAt}
          className="shrink-0 text-caption1 font-medium text-placeholder"
        >
          {formatSeoulDateTime(evaluatedAt)}
        </time>
        <DocumentResultBadge result={opinion} suffix={OPINION_SUFFIX} />
      </div>
      {memo ? (
        <p className="text-body2 break-words whitespace-pre-line text-neutral">{memo}</p>
      ) : (
        <p className="text-body2 text-neutral-subtle">메모 없음</p>
      )}
    </article>
  )
}

export { EvaluatorMemoSection }
