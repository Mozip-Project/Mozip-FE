import { Badge } from '@/components/ui/Badge/badge'
import type { EvaluatorEvaluation } from '@/features/recruitment/types/documentResult'
import { DocumentResultBadge } from '../documentResult/documentResultControls'

type EvaluatorOpinionBadgeProps = {
  evaluation: EvaluatorEvaluation | null
  suffix?: string
}

function EvaluatorOpinionBadge({ evaluation, suffix }: EvaluatorOpinionBadgeProps) {
  if (!evaluation) {
    return (
      <Badge tone="neutral" variant="weak">
        평가 전
      </Badge>
    )
  }
  return <DocumentResultBadge result={evaluation.opinion} suffix={suffix} />
}

export { EvaluatorOpinionBadge }
