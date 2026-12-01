import { Badge, type BADGE_TONES } from '@/components/ui/Badge/badge'
import { SegmentGroup } from '@/components/ui/SegmentGroup/segmentGroup'
import { SegmentOption, type SEGMENT_TONES } from '@/components/ui/SegmentGroup/segmentOption'
import {
  DOCUMENT_RESULT_STATUS_LABEL,
  DOCUMENT_RESULTS,
  type DocumentResult,
} from '@/features/recruitment/types/documentResult'
import { cn } from '@/lib/utils'
import { isOneOf } from '@/utils/isOneOf'
import type { ComponentProps } from 'react'

const SELECTOR_TONE = {
  pass: 'brand',
  hold: 'warning',
  fail: 'critical',
} satisfies Record<DocumentResult, (typeof SEGMENT_TONES)[number]>

const BADGE_TONE = {
  pass: 'positive',
  hold: 'warning',
  fail: 'critical',
} satisfies Record<DocumentResult, (typeof BADGE_TONES)[number]>

type DocumentResultSelectorProps = Omit<
  ComponentProps<typeof SegmentGroup>,
  'value' | 'onValueChange'
> & {
  // 아직 고르지 않았으면 null
  value: DocumentResult | null
  onValueChange: (value: DocumentResult) => void
  'aria-label': string
}

function DocumentResultSelector({
  value,
  onValueChange,
  className,
  ...props
}: DocumentResultSelectorProps) {
  function handleValueChange(value: string) {
    if (isOneOf(DOCUMENT_RESULTS, value)) {
      onValueChange(value)
    }
  }

  return (
    <SegmentGroup
      value={value ?? ''}
      onValueChange={handleValueChange}
      className={cn('w-59', className)}
      {...props}
    >
      {DOCUMENT_RESULTS.map((result) => (
        <SegmentOption key={result} value={result} tone={SELECTOR_TONE[result]}>
          {DOCUMENT_RESULT_STATUS_LABEL[result]}
        </SegmentOption>
      ))}
    </SegmentGroup>
  )
}

type DocumentResultBadgeProps = {
  result: DocumentResult
  // 운영진 의견 표시용 '의견' 등
  suffix?: string
  className?: string
}

function DocumentResultBadge({ result, suffix = '', className }: DocumentResultBadgeProps) {
  return (
    <Badge tone={BADGE_TONE[result]} variant="weak" className={className}>
      {DOCUMENT_RESULT_STATUS_LABEL[result]}
      {suffix}
    </Badge>
  )
}

export { DocumentResultBadge, DocumentResultSelector }
