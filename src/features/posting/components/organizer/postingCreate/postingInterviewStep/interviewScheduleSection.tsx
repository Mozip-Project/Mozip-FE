'use client'

import { useId, type RefObject } from 'react'
import { useController, useWatch, type Control } from 'react-hook-form'
import { Button } from '@/components/ui/Button/button'
import { InlineNotice } from '@/components/ui/InlineNotice/inlineNotice'
import { SelectField } from '@/components/ui/SelectField/selectField'
import type { useInterviewDateSelection } from '@/features/posting/hooks/useInterviewDateSelection'
import type { PostingCreateValues } from '@/features/posting/schemas/postingCreateValues'
import {
  INTERVIEW_APPLICANT_COUNTS,
  INTERVIEW_BREAKS,
  INTERVIEW_DURATIONS,
  INTERVIEW_ROOM_COUNTS,
  MAX_INTERVIEW_DAYS,
} from '@/features/posting/schemas/postingInterviewSchema'
import { getInterviewPeriod } from '@/features/posting/utils/interviewPeriod'
import { useToast } from '@/providers/toastProvider'
import { formatMonthDayWithWeekday } from '@/utils/date'
import { InterviewDateStrip } from './interviewDateStrip'

const DURATION_OPTIONS = INTERVIEW_DURATIONS.map((value) => ({ value, label: `${value}분` }))
const BREAK_OPTIONS = INTERVIEW_BREAKS.map((value) => ({ value, label: `${value}분` }))
const APPLICANT_OPTIONS = INTERVIEW_APPLICANT_COUNTS.map((value) => ({
  value,
  label: `${value}명`,
}))
const ROOM_OPTIONS = INTERVIEW_ROOM_COUNTS.map((value) => ({ value, label: `${value}개` }))

type InterviewScheduleSectionProps = {
  control: Control<PostingCreateValues>
  dateSelection: ReturnType<typeof useInterviewDateSelection>
  dateGroupRef: RefObject<HTMLDivElement | null>
  // 포커스 이동은 다른 섹션을 아는 호출부에서 처리
  onCompleteDates: () => void
  onCancelEdit: () => void
}

function InterviewScheduleSection({
  control,
  dateSelection,
  dateGroupRef,
  onCompleteDates,
  onCancelEdit,
}: InterviewScheduleSectionProps) {
  const titleId = useId()
  const { field: durationField } = useController({ control, name: 'interviewDuration' })
  const { field: breakField } = useController({ control, name: 'interviewBreak' })
  const { field: applicantField } = useController({ control, name: 'interviewApplicantCount' })
  const { field: roomField } = useController({ control, name: 'interviewRoomCount' })
  const { dateMode, draftDates, hasDraftChanged, toggleDraftDate } = dateSelection

  return (
    <section aria-labelledby={titleId} className="flex flex-col items-end gap-gap-xl">
      <h2 id={titleId} className="w-full text-heading2 font-semibold text-neutral">
        면접 진행 방식
      </h2>
      <div className="flex w-full flex-col gap-gap-xl">
        <div className="flex gap-gap-xl">
          <SelectField
            className="min-w-0 flex-1"
            label="면접 1회 시간"
            required
            options={DURATION_OPTIONS}
            value={durationField.value}
            onValueChange={durationField.onChange}
            placeholder="30분"
          />
          <SelectField
            className="min-w-0 flex-1"
            label="쉬는 시간"
            required
            options={BREAK_OPTIONS}
            value={breakField.value}
            onValueChange={breakField.onChange}
            placeholder="0분"
          />
        </div>
        <div className="flex gap-gap-xl">
          <SelectField
            className="min-w-0 flex-1"
            label="면접당 최대 지원자 수"
            required
            options={APPLICANT_OPTIONS}
            value={applicantField.value}
            onValueChange={applicantField.onChange}
            placeholder="1명 (그룹 면접이면 2~5명)"
          />
          <SelectField
            className="min-w-0 flex-1"
            label="같은 시간 면접실 수"
            required
            options={ROOM_OPTIONS}
            value={roomField.value}
            onValueChange={roomField.onChange}
            placeholder="2개"
          />
        </div>
        {dateMode !== 'done' && (
          <InterviewDateField
            control={control}
            groupRef={dateGroupRef}
            selectedDates={draftDates}
            onToggle={toggleDraftDate}
          />
        )}
      </div>
      {dateMode === 'select' && (
        <Button size="s" disabled={draftDates.length === 0} onClick={onCompleteDates}>
          선택 완료
        </Button>
      )}
      {dateMode === 'edit' && (
        <div className="flex gap-gap-s">
          <Button variant="secondary" size="s" onClick={onCancelEdit}>
            취소
          </Button>
          <Button
            size="s"
            disabled={!hasDraftChanged || draftDates.length === 0}
            onClick={onCompleteDates}
          >
            수정 완료
          </Button>
        </div>
      )}
    </section>
  )
}

type InterviewDateFieldProps = {
  control: Control<PostingCreateValues>
  groupRef: RefObject<HTMLDivElement | null>
  selectedDates: string[]
  onToggle: (date: string) => void
}

function InterviewDateField({
  control,
  groupRef,
  selectedDates,
  onToggle,
}: InterviewDateFieldProps) {
  const labelId = useId()
  const { showToast } = useToast()
  const [documentResultDate, finalResultDate] = useWatch({
    control,
    name: ['documentResultDate', 'finalResultDate'],
  })

  if (!documentResultDate || !finalResultDate) {
    return null
  }

  const period = getInterviewPeriod(documentResultDate, finalResultDate)

  return (
    <div
      ref={groupRef}
      role="group"
      aria-labelledby={labelId}
      tabIndex={-1}
      className="flex flex-col gap-gap-s outline-none"
    >
      <p className="flex items-center gap-gap-s text-label1">
        <span id={labelId} className="font-semibold text-neutral">
          면접 날짜
        </span>
        <span>
          <span className="font-semibold text-brand">{selectedDates.length}</span>
          <span className="font-normal text-neutral-subtle"> / {MAX_INTERVIEW_DAYS}일</span>
        </span>
      </p>
      {period && (
        <InlineNotice
          tone="warning"
          title={`면접 가능 기간: ${formatMonthDayWithWeekday(period.startDate)} ~ ${formatMonthDayWithWeekday(period.endDate)}`}
        >
          서류 결과 발표일 다음 날부터 최종 결과 발표일 전날까지 면접을 잡을 수 있어요
        </InlineNotice>
      )}
      <InterviewDateStrip
        documentResultDate={documentResultDate}
        finalResultDate={finalResultDate}
        days={period?.days ?? []}
        selectedDates={selectedDates}
        maxSelectable={MAX_INTERVIEW_DAYS}
        onToggle={onToggle}
        onLimitExceeded={() =>
          showToast({
            title: `면접 날짜는 최대 ${MAX_INTERVIEW_DAYS}개까지 선택할 수 있어요`,
            icon: 'info',
          })
        }
      />
    </div>
  )
}

export { InterviewScheduleSection }
