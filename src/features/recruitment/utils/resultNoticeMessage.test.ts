import { describe, expect, it } from 'vitest'
import { getNoticeVariables } from './resultNoticeMessage'

const CONFIRMED_AT = '2026-10-20T10:00:00+09:00'

describe('getNoticeVariables', () => {
  it('타임테이블을 확정한 면접 공고의 합격자 메시지는 이름·포지션·면접 일시·장소', () => {
    expect(
      getNoticeVariables('pass', {
        hasInterview: true,
        noPosition: false,
        timetableConfirmedAt: CONFIRMED_AT,
      }),
    ).toEqual(['이름', '포지션', '면접 일시', '면접 장소'])
  })

  it('타임테이블 확정 전에는 면접 정보 없음', () => {
    expect(
      getNoticeVariables('pass', {
        hasInterview: true,
        noPosition: false,
        timetableConfirmedAt: null,
      }),
    ).toEqual(['이름', '포지션'])
  })

  it('면접 정보는 불합격자 메시지와 면접 없는 공고에는 없음', () => {
    expect(
      getNoticeVariables('fail', {
        hasInterview: true,
        noPosition: false,
        timetableConfirmedAt: CONFIRMED_AT,
      }),
    ).toEqual(['이름', '포지션'])
    expect(
      getNoticeVariables('pass', {
        hasInterview: false,
        noPosition: false,
        timetableConfirmedAt: null,
      }),
    ).toEqual(['이름', '포지션'])
  })

  it('포지션 없는 모집은 포지션 변수 없음', () => {
    expect(
      getNoticeVariables('pass', {
        hasInterview: false,
        noPosition: true,
        timetableConfirmedAt: null,
      }),
    ).toEqual(['이름'])
  })
})
