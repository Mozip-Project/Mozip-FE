'use client'

import { useRef } from 'react'
import { flushSync } from 'react-dom'
import { useInterviewDateSelection } from '@/features/posting/hooks/useInterviewDateSelection'
import type { PostingCreateValues } from '@/features/posting/schemas/postingCreateValues'
import { cn } from '@/lib/utils'
import { InterviewConditionSection } from './interviewConditionSection'
import { InterviewScheduleSection } from './interviewScheduleSection'
import { InterviewTimeSection } from './interviewTimeSection'
import type { Control } from 'react-hook-form'

function PostingInterviewStep({ control }: { control: Control<PostingCreateValues> }) {
  const dateSelection = useInterviewDateSelection(control)
  const { dateMode, completeDates, cancelEdit, startEdit } = dateSelection
  const timetableTitleRef = useRef<HTMLHeadingElement>(null)
  const dateGroupRef = useRef<HTMLDivElement>(null)

  // 닫힌 날짜 영역 대신 시간표 제목으로 포커스 이동
  function handleCompleteDates() {
    flushSync(completeDates)
    timetableTitleRef.current?.focus()
  }

  function handleCancelEdit() {
    flushSync(cancelEdit)
    timetableTitleRef.current?.focus()
  }

  function handleEditDates() {
    flushSync(startEdit)
    dateGroupRef.current?.focus()
  }

  // 날짜를 고르기 전에는 면접 일정만, 확정 뒤에는 시간표와 면접 조건까지 표시
  return (
    <div className="flex flex-col gap-10 pt-padding-l">
      <InterviewScheduleSection
        control={control}
        dateSelection={dateSelection}
        dateGroupRef={dateGroupRef}
        onCompleteDates={handleCompleteDates}
        onCancelEdit={handleCancelEdit}
      />
      {dateMode !== 'select' && (
        // 날짜 수정 중에는 이전 날짜 기준 시간표를 흐리게 보여 주고 조작 차단
        <div inert={dateMode === 'edit'} className={cn(dateMode === 'edit' && 'opacity-40')}>
          <InterviewTimeSection
            control={control}
            titleRef={timetableTitleRef}
            onEditDates={handleEditDates}
          />
        </div>
      )}
      {dateMode === 'done' && <InterviewConditionSection control={control} />}
    </div>
  )
}

export { PostingInterviewStep }
