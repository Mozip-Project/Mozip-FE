'use client'

import { useId, useState } from 'react'
import { useController, useWatch, type Control } from 'react-hook-form'
import { FieldLabel } from '@/components/ui/FieldLabel/fieldLabel'
import type { PostingCreateValues } from '@/features/posting/schemas/postingCreateValues'
import { getResultDateMinimums } from '@/features/posting/schemas/postingScheduleSchema'
import type { RecruitTimeLock } from '@/features/posting/types'
import { addDays, getTodayIsoDate } from '@/utils/calendar'
import type { TimeOptionType } from '@/utils/time'
import { DateField } from './dateField'
import { DateTimeField } from './dateTimeField'

type ScheduleControl = Control<PostingCreateValues>

type DateName =
  | 'recruitStartDate'
  | 'recruitEndDate'
  | 'documentResultDate'
  | 'finalResultDate'
  | 'activityStartDate'
  | 'activityEndDate'

// 지난 날짜는 달력에서 고를 수 없게 하한이 없거나 오늘보다 앞이면 오늘
// 모집, 활동 시작은 이미 진행 중일 수 있어 제외
function getMinDateFromToday(minDate: string | null, today: string) {
  return minDate !== null && minDate > today ? minDate : today
}

type PostingScheduleStepProps = {
  control: ScheduleControl
  hasInterview: boolean
  // 게시된 공고 수정에서만 사용
  recruitTimeLock?: RecruitTimeLock
}

function PostingScheduleStep({ control, hasInterview, recruitTimeLock }: PostingScheduleStepProps) {
  const titleId = useId()
  const [today] = useState(getTodayIsoDate)
  const [recruitStartDate, recruitEndDate, documentResultDate] = useWatch({
    control,
    name: ['recruitStartDate', 'recruitEndDate', 'documentResultDate'],
  })
  const resultMinDates = getResultDateMinimums({ recruitEndDate, documentResultDate }, hasInterview)
  const { field: finalResultField } = useController({ control, name: 'finalResultDate' })
  const { field: activityStartField } = useController({ control, name: 'activityStartDate' })
  const { field: activityEndField } = useController({ control, name: 'activityEndDate' })

  function handleFinalResultDateChange(date: string) {
    finalResultField.onChange(date)
    // 활동은 최종 결과 발표일부터라 발표일이 활동 시작보다 뒤로 가면 활동 기간 비움
    if (activityStartField.value && activityStartField.value < date) {
      activityStartField.onChange(null)
      activityEndField.onChange(null)
      return
    }
    // 시작일 없이 고른 종료일은 발표일 다음 날부터 가능
    if (!activityStartField.value && activityEndField.value && activityEndField.value <= date) {
      activityEndField.onChange(null)
    }
  }

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-gap-xl pt-padding-l">
      <h2 id={titleId} className="text-heading2 font-semibold text-neutral">
        모집 일정
      </h2>
      <div className="grid grid-cols-2 gap-gap-xl">
        <ScheduleDateTimeField
          control={control}
          label="모집 시작"
          timeType="start"
          dateName="recruitStartDate"
          timeName="recruitStartTime"
          lockedNotice={
            recruitTimeLock?.isStartLocked
              ? '이미 모집이 시작돼 시작 일시는 바꿀 수 없어요'
              : undefined
          }
        />
        <ScheduleDateTimeField
          control={control}
          label="모집 마감"
          timeType="end"
          dateName="recruitEndDate"
          timeName="recruitEndTime"
          minDate={getMinDateFromToday(recruitStartDate, today)}
          lockedNotice={
            recruitTimeLock?.isEndLocked
              ? '이미 모집이 마감돼 마감 일시는 바꿀 수 없어요'
              : undefined
          }
        />
        {hasInterview && (
          <ScheduleDateField
            control={control}
            name="documentResultDate"
            label="서류 결과 발표일"
            required
            minDate={getMinDateFromToday(resultMinDates.documentResultDate, today)}
          />
        )}
        <DateField
          className="min-w-0"
          label="최종 결과 발표일"
          required
          value={finalResultField.value}
          onValueChange={handleFinalResultDateChange}
          minDate={getMinDateFromToday(resultMinDates.finalResultDate, today)}
        />
        <ActivityPeriodField
          today={today}
          finalResultDate={finalResultField.value}
          startDate={activityStartField.value}
          onStartDateChange={activityStartField.onChange}
          endDate={activityEndField.value}
          onEndDateChange={activityEndField.onChange}
        />
      </div>
    </section>
  )
}

type ScheduleDateTimeFieldProps = {
  control: ScheduleControl
  label: string
  timeType: TimeOptionType
  dateName: 'recruitStartDate' | 'recruitEndDate'
  timeName: 'recruitStartTime' | 'recruitEndTime'
  minDate?: string | null
  // 있으면 날짜·시간을 잠그고 이유 표시
  lockedNotice?: string
}

function ScheduleDateTimeField({
  control,
  label,
  timeType,
  dateName,
  timeName,
  minDate,
  lockedNotice,
}: ScheduleDateTimeFieldProps) {
  const lockedNoticeId = useId()
  const { field: dateField } = useController({ control, name: dateName })
  const { field: timeField } = useController({ control, name: timeName })

  return (
    <div className="flex min-w-0 flex-col gap-gap-s">
      <DateTimeField
        label={label}
        required
        timeType={timeType}
        date={dateField.value}
        onDateChange={dateField.onChange}
        time={timeField.value}
        onTimeChange={timeField.onChange}
        minDate={minDate}
        disabled={lockedNotice !== undefined}
        describedBy={lockedNotice ? lockedNoticeId : undefined}
      />
      {lockedNotice && (
        <p id={lockedNoticeId} className="text-caption1 font-normal text-neutral-subtle">
          {lockedNotice}
        </p>
      )}
    </div>
  )
}

type ScheduleDateFieldProps = {
  control: ScheduleControl
  name: DateName
  label: string
  required?: boolean
  isLabelHidden?: boolean
  minDate?: string | null
  className?: string
}

function ScheduleDateField({
  control,
  name,
  className = 'min-w-0',
  ...props
}: ScheduleDateFieldProps) {
  const { field } = useController({ control, name })

  return (
    <DateField
      className={className}
      value={field.value}
      onValueChange={field.onChange}
      {...props}
    />
  )
}

type ActivityPeriodFieldProps = {
  today: string
  finalResultDate: string | null
  startDate: string | null
  onStartDateChange: (date: string) => void
  endDate: string | null
  onEndDateChange: (date: string) => void
}

function ActivityPeriodField({
  today,
  finalResultDate,
  startDate,
  onStartDateChange,
  endDate,
  onEndDateChange,
}: ActivityPeriodFieldProps) {
  const labelId = useId()
  // 활동은 최종 결과 발표일부터, 서버는 활동 종료가 시작보다 뒤여야 해 시작 다음 날부터
  const endBaseDate = startDate ?? finalResultDate
  const endMinDate = getMinDateFromToday(endBaseDate ? addDays(endBaseDate, 1) : null, today)

  return (
    <div role="group" aria-labelledby={labelId} className="flex min-w-0 flex-col gap-gap-s">
      <FieldLabel id={labelId} label="활동 기간" />
      <div className="flex items-center gap-gap-s">
        <DateField
          className="min-w-0 flex-1"
          label="활동 시작일"
          isLabelHidden
          value={startDate}
          onValueChange={onStartDateChange}
          minDate={finalResultDate}
        />
        <span aria-hidden className="shrink-0 text-body2 font-normal text-neutral-subtle">
          ~
        </span>
        <DateField
          className="min-w-0 flex-1"
          label="활동 종료일"
          isLabelHidden
          value={endDate}
          onValueChange={onEndDateChange}
          minDate={endMinDate}
        />
      </div>
    </div>
  )
}

export { PostingScheduleStep }
