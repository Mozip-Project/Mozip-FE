import { useState } from 'react'
import { Avatar } from '@/components/ui/Avatar/avatar'
import { Chip } from '@/components/ui/Chip/chip'
import {
  DOCUMENT_RESULT_STATUS_LABEL,
  DOCUMENT_RESULTS,
  type EvaluatorOpinion,
} from '@/features/recruitment/types/documentResult'
import {
  countEvaluated,
  countOpinions,
  filterEvaluatorsByOpinion,
  type OpinionFilter,
} from '@/features/recruitment/utils/applicantOpinions'
import { cn } from '@/lib/utils'
import { formatSeoulDateTime } from '@/utils/date'
import { EvaluatorOpinionBadge } from './evaluatorOpinionBadge'

const OPINION_SUFFIX = ' 의견'

function EvaluatorMemoSection({ evaluators }: { evaluators: readonly EvaluatorOpinion[] }) {
  const [filter, setFilter] = useState<OpinionFilter>('all')
  const opinionCounts = countOpinions(evaluators)
  const visibleEvaluators = filterEvaluatorsByOpinion(evaluators, filter)
  const filterOptions = [
    { value: 'all', label: `전체 ${countEvaluated(evaluators)}` },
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
      {visibleEvaluators.length === 0 && filter !== 'all' ? (
        <p className="flex h-30 items-center justify-center rounded-l bg-neutral-weak text-body2 text-neutral-subtle">
          {DOCUMENT_RESULT_STATUS_LABEL[filter]}
          {OPINION_SUFFIX}이 없어요.
        </p>
      ) : (
        <ul className="grid grid-cols-2 items-start gap-gap-l">
          {visibleEvaluators.map((evaluator) => (
            <li key={evaluator.id}>
              <EvaluatorMemoCard evaluator={evaluator} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function EvaluatorMemoCard({ evaluator }: { evaluator: EvaluatorOpinion }) {
  const { name, teamName, evaluation } = evaluator

  return (
    <article
      className={cn(
        'flex flex-col gap-gap-m rounded-l border border-neutral-muted bg-layer-default p-padding-xl',
        !evaluation && 'border-dashed',
      )}
    >
      <div className="flex items-center gap-gap-s">
        <div className="flex min-w-0 flex-1 items-center gap-gap-s">
          <Avatar size={28} />
          <span className="truncate text-label1 font-semibold text-neutral">{name}</span>
          {teamName && (
            <span className="shrink-0 text-label2 font-medium text-neutral-subtle">{teamName}</span>
          )}
        </div>
        {evaluation?.evaluatedAt && (
          <time
            dateTime={evaluation.evaluatedAt}
            className="shrink-0 text-caption1 font-medium text-placeholder"
          >
            {formatSeoulDateTime(evaluation.evaluatedAt)}
          </time>
        )}
        <EvaluatorOpinionBadge evaluation={evaluation} suffix={OPINION_SUFFIX} />
      </div>
      <MemoText evaluation={evaluation} />
    </article>
  )
}

function MemoText({ evaluation }: { evaluation: EvaluatorOpinion['evaluation'] }) {
  if (!evaluation) {
    return <p className="text-body2 text-neutral-subtle">아직 평가하지 않았어요.</p>
  }
  if (!evaluation.memo) {
    return <p className="text-body2 text-neutral-subtle">메모 없음</p>
  }
  return (
    <p className="text-body2 break-words whitespace-pre-line text-neutral">{evaluation.memo}</p>
  )
}

export { EvaluatorMemoSection }
