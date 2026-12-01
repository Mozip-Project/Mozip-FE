'use client'

import { Toggle as TogglePrimitive } from 'radix-ui'
import { useId, type ComponentProps } from 'react'
import { cn } from '@/lib/utils'
import { formatMonthDayWithWeekday } from '@/utils/date'
import { getSlotEndTime, groupSlotKeysByDate } from '@/utils/timeSlot'
import { toggleInOrder } from '@/utils/toggleInOrder'

type AvailabilityAnswerFieldProps = {
  // 운영진이 연 면접 칸 시작 시각('YYYY-MM-DDTHH:mm')
  interviewSlots: readonly string[]
  // 칸 하나의 면접 시간, 칩의 끝 시각에 사용
  interviewMinutes: number
  // 고른 칸, interviewSlots와 같은 형식
  value: readonly string[]
  onChange: (value: string[]) => void
}

function TimeChip({ className, ...props }: ComponentProps<typeof TogglePrimitive.Root>) {
  return (
    <TogglePrimitive.Root
      data-slot="time-chip"
      className={cn(
        'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-m border border-neutral-muted bg-layer-default px-3.5 py-2 text-label1 font-medium whitespace-nowrap text-neutral-subtle select-none',
        'aria-pressed:border-brand-solid aria-pressed:bg-brand-weak aria-pressed:font-semibold aria-pressed:text-brand',
        'transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring focus-visible:outline-solid motion-reduce:transition-none',
        className,
      )}
      {...props}
    />
  )
}

function AvailabilityAnswerField({
  interviewSlots,
  interviewMinutes,
  value,
  onChange,
}: AvailabilityAnswerFieldProps) {
  const dateLabelIdPrefix = useId()
  const slotGroups = groupSlotKeysByDate(interviewSlots)
  const slotOrder = slotGroups.flatMap(({ slotKeys }) => slotKeys)

  function handleSlotToggle(slotKey: string, isSelected: boolean) {
    onChange(toggleInOrder(slotOrder, value, slotKey, isSelected))
  }

  return (
    <div className="flex flex-col">
      {slotGroups.map(({ date, slotKeys }) => {
        const dateLabelId = `${dateLabelIdPrefix}-${date}`

        return (
          <div
            key={date}
            role="group"
            aria-labelledby={dateLabelId}
            className="flex items-start gap-gap-l border-b border-neutral-subtle py-4 last:border-b-0"
          >
            <p id={dateLabelId} className="w-22 shrink-0 text-label1 font-semibold text-neutral">
              {formatMonthDayWithWeekday(date)}
            </p>
            <div className="flex min-w-0 flex-1 flex-wrap gap-gap-s">
              {slotKeys.map((slotKey) => {
                const startTime = slotKey.slice(11, 16)

                return (
                  <TimeChip
                    key={slotKey}
                    pressed={value.includes(slotKey)}
                    onPressedChange={(isSelected) => handleSlotToggle(slotKey, isSelected)}
                  >
                    {startTime} ~ {getSlotEndTime(startTime, interviewMinutes)}
                  </TimeChip>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export { AvailabilityAnswerField }
