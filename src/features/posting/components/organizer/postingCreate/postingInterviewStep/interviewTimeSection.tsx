'use client'

import { useId, type RefObject } from 'react'
import { useController, useWatch, type Control } from 'react-hook-form'
import CalendarIcon from '@/assets/icons/calendar.svg'
import { Button } from '@/components/ui/Button/button'
import { InlineNotice } from '@/components/ui/InlineNotice/inlineNotice'
import { useSlotDragSelection } from '@/features/posting/hooks/useSlotDragSelection'
import type { PostingCreateValues } from '@/features/posting/schemas/postingCreateValues'
import { SHORT_SLOT_BLOCK_MESSAGE } from '@/features/posting/schemas/postingInterviewSchema'
import { INTERVIEW_SLOT_MINUTES } from '@/features/posting/types'
import { toInterviewDay } from '@/features/posting/utils/interviewPeriod'
import {
  countInterviewsInBlock,
  getSlotBlocks,
  hasDateGap,
  hasShortSlotBlock,
  TIMETABLE_HOUR_LABELS,
  TIMETABLE_SLOT_TIMES,
} from '@/features/posting/utils/interviewTimetable'
import { cn } from '@/lib/utils'
import { formatCalendarDateLabel } from '@/utils/calendar'
import { formatMonthDay } from '@/utils/date'
import { getSlotEndTime, toSlotKey } from '@/utils/timeSlot'

const SLOT_HEIGHT_PX = 28
const BLOCK_LABEL_OFFSET_PX = 8

type InterviewTimeSectionProps = {
  control: Control<PostingCreateValues>
  titleRef: RefObject<HTMLHeadingElement | null>
  onEditDates: () => void
}

function InterviewTimeSection({ control, titleRef, onEditDates }: InterviewTimeSectionProps) {
  const titleId = useId()
  const [dates, interviewDuration, interviewBreak] = useWatch({
    control,
    name: ['interviewDates', 'interviewDuration', 'interviewBreak'],
  })
  const { field } = useController({ control, name: 'interviewSlots' })
  const durationMinutes = interviewDuration ? Number(interviewDuration) : null
  const breakMinutes = interviewBreak ? Number(interviewBreak) : null
  const hasShortBlock = durationMinutes !== null && hasShortSlotBlock(field.value, durationMinutes)
  const selection = useSlotDragSelection({
    dates,
    selectedSlots: field.value,
    onSelectedSlotsChange: field.onChange,
  })

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-gap-xl">
      <div className="flex items-center justify-between gap-gap-m">
        <div className="flex flex-col gap-0.5">
          <h2
            ref={titleRef}
            id={titleId}
            tabIndex={-1}
            className="text-heading2 font-semibold text-neutral outline-none"
          >
            면접 가능 시간
          </h2>
          <p className="text-label2 font-normal text-neutral-subtle">
            칸을 드래그해서 면접 볼 시간을 선택해 주세요
          </p>
        </div>
        <Button variant="secondary" size="s" onClick={onEditDates}>
          <CalendarIcon aria-hidden />
          날짜 수정
        </Button>
      </div>
      {/* 시간표는 입력 칸이 아니라 벗어남 기준 없이 고르는 즉시 안내 */}
      {hasShortBlock && (
        <InlineNotice tone="critical" role="alert">
          {SHORT_SLOT_BLOCK_MESSAGE}
        </InlineNotice>
      )}
      <div
        onPointerDown={selection.handlePointerDown}
        onPointerMove={selection.handlePointerMove}
        onPointerUp={selection.handlePointerUp}
        onPointerCancel={selection.handlePointerCancel}
        className="flex h-198 touch-none overflow-hidden rounded-l border border-neutral-muted bg-layer-default select-none"
      >
        <div aria-hidden className="flex w-16 shrink-0 flex-col">
          <div className="h-16 shrink-0 border-b border-neutral-muted" />
          {TIMETABLE_HOUR_LABELS.map((time) => (
            <div
              key={time}
              className="h-14 shrink-0 border-b border-neutral-subtle pt-1.5 pl-3 text-caption1 font-medium text-neutral-subtle"
            >
              {time}
            </div>
          ))}
        </div>
        {dates.map((date, dateIndex) => (
          <TimetableDateColumn
            key={date}
            date={date}
            dateIndex={dateIndex}
            previousDate={dates[dateIndex - 1]}
            selection={selection}
            durationMinutes={durationMinutes}
            breakMinutes={breakMinutes}
          />
        ))}
      </div>
    </section>
  )
}

type TimetableDateColumnProps = {
  date: string
  // 시간표 칸의 data-date-index, 드래그 위치 계산용
  dateIndex: number
  previousDate: string | undefined
  selection: ReturnType<typeof useSlotDragSelection>
  durationMinutes: number | null
  breakMinutes: number | null
}

function TimetableDateColumn({
  date,
  dateIndex,
  previousDate,
  selection,
  durationMinutes,
  breakMinutes,
}: TimetableDateColumnProps) {
  const day = toInterviewDay(date)
  // 드래그 중인 범위까지 반영해 묶음과 횟수를 바로 갱신
  const displayedKeys = TIMETABLE_SLOT_TIMES.map((time) => toSlotKey(date, time)).filter(
    selection.isSlotSelected,
  )

  return (
    <>
      {previousDate && hasDateGap(previousDate, date) && (
        <div aria-hidden className="w-3 shrink-0 bg-neutral-weak" />
      )}
      <div
        role="group"
        aria-label={formatCalendarDateLabel(date)}
        className="flex min-w-0 flex-1 flex-col border-l border-neutral-subtle"
      >
        <div
          aria-hidden
          className={cn(
            'flex h-16 shrink-0 flex-col items-center justify-center border-b border-neutral-muted font-medium whitespace-nowrap',
            day.isSunday ? 'text-critical' : 'text-neutral',
          )}
        >
          <span className={cn('text-label2', !day.isSunday && 'text-neutral-subtle')}>
            {day.weekday}
          </span>
          <span className="text-body1">{formatMonthDay(date)}</span>
        </div>
        <div className="relative flex flex-col">
          {TIMETABLE_SLOT_TIMES.map((time, slotIndex) => {
            const key = toSlotKey(date, time)

            return (
              <button
                key={time}
                type="button"
                data-date-index={dateIndex}
                data-slot-index={slotIndex}
                aria-label={`${time}~${getSlotEndTime(time, INTERVIEW_SLOT_MINUTES)}`}
                aria-pressed={selection.isSlotSaved(key)}
                onClick={(event) => selection.handleKeyboardToggle(event, key)}
                className={cn(
                  'h-7 w-full shrink-0 cursor-pointer border-b border-neutral-subtle outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring focus-visible:outline-solid',
                  // 정각~30분 칸 아래는 점선으로 30분 구분
                  slotIndex % 2 === 0 && 'border-dashed',
                  selection.isSlotSelected(key) && 'bg-brand-weak-pressed',
                )}
              />
            )
          })}
          {durationMinutes !== null &&
            breakMinutes !== null &&
            getSlotBlocks(date, displayedKeys).map((block) => (
              <span
                key={block.startIndex}
                aria-hidden
                className="pointer-events-none absolute left-2.25 text-label2 font-medium whitespace-nowrap text-brand-contrast"
                style={{ top: block.startIndex * SLOT_HEIGHT_PX + BLOCK_LABEL_OFFSET_PX }}
              >
                면접 {countInterviewsInBlock(block, durationMinutes, breakMinutes)}회 가능
              </span>
            ))}
        </div>
      </div>
    </>
  )
}

export { InterviewTimeSection }
