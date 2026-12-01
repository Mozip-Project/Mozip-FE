import { useState } from 'react'
import { useController, type Control } from 'react-hook-form'
import type { PostingCreateValues } from '@/features/posting/schemas/postingCreateValues'
import { getSlotDate } from '@/utils/timeSlot'

// select: 처음 고르는 중, edit: 고른 날짜를 수정하는 중, done: 날짜 확정
type DateMode = 'select' | 'edit' | 'done'

function useInterviewDateSelection(control: Control<PostingCreateValues>) {
  const { field: datesField } = useController({ control, name: 'interviewDates' })
  const { field: slotsField } = useController({ control, name: 'interviewSlots' })
  // 날짜를 이미 고른 상태로 돌아오면 시간 선택부터 표시
  const [dateMode, setDateMode] = useState<DateMode>(() =>
    datesField.value.length === 0 ? 'select' : 'done',
  )
  // 완료 전까지 고른 날짜는 임시로 두고, 취소하면 이전 날짜 유지
  const [draftDates, setDraftDates] = useState(datesField.value)
  const hasDraftChanged = draftDates.join() !== datesField.value.join()

  function toggleDraftDate(date: string) {
    setDraftDates(
      draftDates.includes(date)
        ? draftDates.filter((draftDate) => draftDate !== date)
        : [...draftDates, date].sort(),
    )
  }

  // 빠진 날짜의 시간표 칸은 함께 지움
  function completeDates() {
    datesField.onChange(draftDates)
    slotsField.onChange(slotsField.value.filter((slot) => draftDates.includes(getSlotDate(slot))))
    setDateMode('done')
  }

  function cancelEdit() {
    setDraftDates(datesField.value)
    setDateMode('done')
  }

  function startEdit() {
    setDraftDates(datesField.value)
    setDateMode('edit')
  }

  return {
    dateMode,
    draftDates,
    hasDraftChanged,
    toggleDraftDate,
    completeDates,
    cancelEdit,
    startEdit,
  }
}

export { useInterviewDateSelection }
