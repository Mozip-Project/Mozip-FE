import { act, renderHook } from '@testing-library/react'
import { useForm } from 'react-hook-form'
import { describe, expect, it } from 'vitest'
import {
  EMPTY_POSTING_CREATE,
  type PostingCreateValues,
} from '@/features/posting/schemas/postingCreateValues'
import { useInterviewDateSelection } from './useInterviewDateSelection'

function renderDateSelection(defaultValues: Partial<PostingCreateValues> = {}) {
  return renderHook(() => {
    const form = useForm<PostingCreateValues>({
      defaultValues: { ...EMPTY_POSTING_CREATE, ...defaultValues },
    })
    return {
      selection: useInterviewDateSelection(form.control),
      getValues: form.getValues,
    }
  })
}

const SAVED_VALUES = {
  interviewDates: ['2026-10-20', '2026-10-22'],
  interviewSlots: ['2026-10-20T10:00', '2026-10-22T14:00'],
} satisfies Partial<PostingCreateValues>

describe('useInterviewDateSelection', () => {
  it('고른 날짜가 없으면 날짜 선택부터, 있으면 시간 선택부터 표시', () => {
    expect(renderDateSelection().result.current.selection.dateMode).toBe('select')
    expect(renderDateSelection(SAVED_VALUES).result.current.selection.dateMode).toBe('done')
  })

  it('고른 날짜는 완료 전까지 폼에 반영하지 않고 날짜 순으로 정렬', () => {
    const { result } = renderDateSelection()

    act(() => result.current.selection.toggleDraftDate('2026-10-22'))
    act(() => result.current.selection.toggleDraftDate('2026-10-20'))

    expect(result.current.selection.draftDates).toEqual(['2026-10-20', '2026-10-22'])
    expect(result.current.selection.hasDraftChanged).toBe(true)
    expect(result.current.getValues('interviewDates')).toEqual([])
  })

  it('완료하면 날짜를 반영하고 빠진 날짜의 시간표 칸을 함께 지움', () => {
    const { result } = renderDateSelection(SAVED_VALUES)

    act(() => result.current.selection.startEdit())
    act(() => result.current.selection.toggleDraftDate('2026-10-22'))
    act(() => result.current.selection.completeDates())

    expect(result.current.selection.dateMode).toBe('done')
    expect(result.current.getValues('interviewDates')).toEqual(['2026-10-20'])
    expect(result.current.getValues('interviewSlots')).toEqual(['2026-10-20T10:00'])
  })

  it('수정을 취소하면 이전 날짜와 칸을 그대로 유지', () => {
    const { result } = renderDateSelection(SAVED_VALUES)

    act(() => result.current.selection.startEdit())
    act(() => result.current.selection.toggleDraftDate('2026-10-22'))
    act(() => result.current.selection.cancelEdit())

    expect(result.current.selection.dateMode).toBe('done')
    expect(result.current.selection.draftDates).toEqual(SAVED_VALUES.interviewDates)
    expect(result.current.getValues('interviewSlots')).toEqual(SAVED_VALUES.interviewSlots)
  })
})
