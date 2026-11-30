'use client'

import { useRef } from 'react'
import { ScrollBar } from '@/components/ui/ScrollBar/scrollBar'
import type { InterviewDay } from '@/features/posting/utils/interviewPeriod'
import { useScrollThumb } from '@/hooks/useScrollThumb'
import { cn } from '@/lib/utils'
import { formatCalendarDateLabel } from '@/utils/calendar'
import { formatMonthDayWithWeekday } from '@/utils/date'

type InterviewDateStripProps = {
  documentResultDate: string
  finalResultDate: string
  days: InterviewDay[]
  selectedDates: string[]
  maxSelectable: number
  onToggle: (date: string) => void
  onLimitExceeded: () => void
}

function InterviewDateStrip({
  documentResultDate,
  finalResultDate,
  days,
  selectedDates,
  maxSelectable,
  onToggle,
  onLimitExceeded,
}: InterviewDateStripProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const thumb = useScrollThumb(scrollRef, days.length)
  const isLimitReached = selectedDates.length >= maxSelectable

  return (
    <div className="flex flex-col gap-2.5 rounded-l border border-neutral-muted bg-layer-default px-padding-m py-3.5">
      <div className="relative flex gap-gap-s">
        <BoundaryDate label="서류 발표" date={documentResultDate} />
        <div
          ref={scrollRef}
          className="flex min-w-0 flex-1 [scrollbar-width:none] gap-gap-s overflow-x-auto [&::-webkit-scrollbar]:hidden"
        >
          {days.map((day) => {
            const isSelected = selectedDates.includes(day.date)
            const isBlocked = !isSelected && isLimitReached

            return (
              <button
                key={day.date}
                type="button"
                aria-label={formatCalendarDateLabel(day.date)}
                aria-pressed={isSelected}
                aria-disabled={isBlocked || undefined}
                onClick={() => (isBlocked ? onLimitExceeded() : onToggle(day.date))}
                className={cn(
                  // 10일까지는 너비를 나눠 채우고, 더 길면 같은 너비로 가로 스크롤
                  'flex h-13 min-w-[calc((100%-var(--spacing-gap-s)*9)/10)] flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-m border border-transparent whitespace-nowrap outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring focus-visible:outline-solid aria-disabled:cursor-default',
                  isSelected && 'border-brand-solid bg-brand-weak',
                  day.isSunday ? 'text-critical' : 'text-neutral',
                )}
              >
                <span
                  className={cn(
                    'text-caption1 font-normal',
                    !day.isSunday && 'text-neutral-subtle',
                  )}
                >
                  {day.weekday}
                </span>
                <span className="text-label1 font-medium">{day.dayLabel}</span>
              </button>
            )
          })}
        </div>
        <BoundaryDate label="최종 발표" date={finalResultDate} />
        {!thumb.isAtStart && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-19 w-[69px] bg-linear-to-l from-transparent via-(--background-color-layer-default) via-60% to-(--background-color-layer-default)"
          />
        )}
        {!thumb.isAtEnd && (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-19 w-[69px] bg-linear-to-r from-transparent via-(--background-color-layer-default) via-60% to-(--background-color-layer-default)"
          />
        )}
      </div>
      {thumb.hasOverflow && <ScrollBar scrollRef={scrollRef} thumb={thumb} />}
    </div>
  )
}

function BoundaryDate({ label, date }: { label: string; date: string }) {
  return (
    <p className="flex h-13 w-19 shrink-0 flex-col items-center justify-center gap-0.5 rounded-m bg-neutral-weak px-padding-xs whitespace-nowrap">
      <span className="text-caption1 font-medium text-neutral-subtle">{label}</span>
      <span className="text-label2 font-semibold text-neutral-muted">
        {formatMonthDayWithWeekday(date)}
      </span>
    </p>
  )
}

export { InterviewDateStrip }
