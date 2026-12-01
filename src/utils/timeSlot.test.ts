import { describe, expect, it } from 'vitest'
import { getSlotEndTime, groupSlotKeysByDate } from './timeSlot'

describe('getSlotEndTime', () => {
  it('칸 길이만큼 더한 끝 시각', () => {
    expect(getSlotEndTime('21:30', 30)).toBe('22:00')
    expect(getSlotEndTime('09:45', 30)).toBe('10:15')
  })
})

describe('groupSlotKeysByDate', () => {
  it('날짜별로 묶고 날짜·시각 순으로 정렬', () => {
    expect(
      groupSlotKeysByDate([
        '2026-10-22T14:00',
        '2026-10-21T13:30',
        '2026-10-21T13:00',
        '2026-10-22T13:30',
      ]),
    ).toEqual([
      { date: '2026-10-21', slotKeys: ['2026-10-21T13:00', '2026-10-21T13:30'] },
      { date: '2026-10-22', slotKeys: ['2026-10-22T13:30', '2026-10-22T14:00'] },
    ])
  })

  it('칸이 없으면 빈 배열', () => {
    expect(groupSlotKeysByDate([])).toEqual([])
  })
})
