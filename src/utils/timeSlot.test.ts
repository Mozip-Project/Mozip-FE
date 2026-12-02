import { describe, expect, it } from 'vitest'
import { getIntervalStartTimes, getSlotEndTime, getSlotTime, groupSlotKeysByDate } from './timeSlot'

describe('getIntervalStartTimes', () => {
  it('면접+쉬는 시간 간격으로 자르고, 끝에 면접이 안 들어가는 자투리는 버림', () => {
    expect(getIntervalStartTimes('11:00', '13:00', 30, 40)).toEqual(['11:00', '11:40', '12:20'])
    expect(getIntervalStartTimes('11:00', '12:10', 30, 40)).toEqual(['11:00', '11:40'])
    expect(getIntervalStartTimes('11:00', '12:09', 30, 40)).toEqual(['11:00'])
  })

  it('자정을 넘는 칸은 만들지 않음', () => {
    expect(getIntervalStartTimes('23:00', '23:59', 30, 30)).toEqual(['23:00'])
    expect(getIntervalStartTimes('23:00', '24:00', 30, 30)).toEqual(['23:00'])
  })

  it('길이나 간격이 0 이하면 빈 목록', () => {
    expect(getIntervalStartTimes('11:00', '13:00', 0, 30)).toEqual([])
    expect(getIntervalStartTimes('11:00', '13:00', 30, 0)).toEqual([])
  })
})

describe('getSlotTime', () => {
  it('칸 키에서 시작 시각만', () => {
    expect(getSlotTime('2026-12-01T09:30')).toBe('09:30')
  })
})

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
