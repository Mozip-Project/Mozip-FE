import { describe, expect, it } from 'vitest'
import { formatInterviewPeriod, toNoticeVariables } from './resultNoticeMessage'

describe('toNoticeVariables', () => {
  it('서버 변수를 순서대로 본문 변수 이름으로 바꿈', () => {
    expect(toNoticeVariables(['NAME', 'POSITION', 'INTERVIEW_AT'])).toEqual([
      '이름',
      '포지션',
      '면접 일시',
    ])
  })
})

describe('formatInterviewPeriod', () => {
  it('면접 날짜 중 첫 날과 마지막 날을 요일과 함께 표시', () => {
    expect(
      formatInterviewPeriod([
        { date: '2026-10-22' },
        { date: '2026-10-20' },
        { date: '2026-10-21' },
      ]),
    ).toBe('10/20 (화) ~ 10/22 (목)')
  })

  it('하루면 그 날만, 면접 날짜가 없으면 값 없음', () => {
    expect(formatInterviewPeriod([{ date: '2026-10-21' }])).toBe('10/21 (수)')
    expect(formatInterviewPeriod([])).toBeUndefined()
  })
})
