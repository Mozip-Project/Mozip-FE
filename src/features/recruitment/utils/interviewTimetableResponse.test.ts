import { describe, expect, it } from 'vitest'
import type {
  InterviewTimetableFieldsFragment,
  TimetableApplicationFieldsFragment,
} from '@/gql/graphql'
import {
  findInterviewIdAt,
  toInterviewTimetable,
  toTimetableInterviewer,
} from './interviewTimetableResponse'

function createApplication(
  id: string,
  positionName: string | null,
  availableTimes: string[] = [],
): TimetableApplicationFieldsFragment {
  return {
    id,
    user: { name: `지원자${id}` },
    position: positionName ? { name: positionName } : null,
    availableTimes,
  }
}

const APPLICANT_1 = createApplication('1', '디자인', ['2026-10-21T13:00:00+09:00'])
const APPLICANT_2 = createApplication('2', '개발')
const APPLICANT_3 = createApplication('3', null, ['2026-10-22T13:25:00+09:00'])

const FIELDS: InterviewTimetableFieldsFragment = {
  confirmedAt: null,
  editing: false,
  trackCount: 2,
  slots: [
    { startAt: '2026-10-21T13:00:00+09:00' },
    { startAt: '2026-10-21T13:25:00+09:00' },
    { startAt: '2026-10-22T13:00:00+09:00' },
  ],
  interviews: [
    {
      id: 'interview-1',
      startAt: '2026-10-21T13:00:00+09:00',
      track: 2,
      location: '301호',
      applicants: [APPLICANT_1, APPLICANT_2],
      interviewers: [{ id: 'member-1' }],
    },
  ],
  unassignedApplicants: [APPLICANT_3],
}

describe('toInterviewTimetable', () => {
  it('블록을 한국 날짜별 시각 목록으로 묶고 열 수는 그대로', () => {
    const { timetable } = toInterviewTimetable(FIELDS)

    expect(timetable.trackCount).toBe(2)
    expect(timetable.days).toEqual([
      { date: '2026-10-21', times: ['13:00', '13:25'] },
      { date: '2026-10-22', times: ['13:00'] },
    ])
  })

  it('그룹 면접은 칸 하나에 지원자 여러 명으로 옮김', () => {
    const { timetable } = toInterviewTimetable(FIELDS)

    expect(timetable.interviews).toEqual([
      {
        id: 'interview-1',
        date: '2026-10-21',
        time: '13:00',
        track: 2,
        applicantIds: ['1', '2'],
        interviewerIds: ['member-1'],
        location: '301호',
      },
    ])
    expect(timetable.unassignedApplicantIds).toEqual(['3'])
  })

  it('확정 시각이 있으면 확정, 수정 모드는 서버 값 그대로', () => {
    expect(toInterviewTimetable(FIELDS).status).toEqual({ isConfirmed: false, isEditing: false })
    expect(
      toInterviewTimetable({ ...FIELDS, confirmedAt: '2026-10-20T12:00:00+09:00', editing: true })
        .status,
    ).toEqual({ isConfirmed: true, isEditing: true })
  })

  it('배정된 지원자와 미배정 지원자를 합쳐 지원자 목록을 만듦', () => {
    const { applicants } = toInterviewTimetable(FIELDS)

    expect(applicants).toEqual([
      {
        id: '1',
        name: '지원자1',
        positionName: '디자인',
        availableTimes: [{ date: '2026-10-21', time: '13:00' }],
      },
      { id: '2', name: '지원자2', positionName: '개발', availableTimes: [] },
      {
        id: '3',
        name: '지원자3',
        positionName: null,
        availableTimes: [{ date: '2026-10-22', time: '13:25' }],
      },
    ])
  })

  it('UTC로 온 시각도 한국 날짜·시각으로 읽음', () => {
    const { timetable, applicants } = toInterviewTimetable({
      ...FIELDS,
      slots: [{ startAt: '2026-10-20T15:30:00Z' }],
      interviews: [],
      unassignedApplicants: [createApplication('4', null, ['2026-10-20T15:30:00Z'])],
    })

    expect(timetable.days).toEqual([{ date: '2026-10-21', times: ['00:30'] }])
    expect(applicants[0]?.availableTimes).toEqual([{ date: '2026-10-21', time: '00:30' }])
  })
})

describe('findInterviewIdAt', () => {
  it('보낸 날짜·시각·열의 칸 id, 서버 시간대 표기가 달라도 찾음', () => {
    const fields = {
      ...FIELDS,
      interviews: FIELDS.interviews.map((interview) => ({
        ...interview,
        startAt: '2026-10-21T04:00:00Z',
      })),
    }

    expect(findInterviewIdAt(fields, { date: '2026-10-21', time: '13:00', track: 2 })).toBe(
      'interview-1',
    )
    expect(findInterviewIdAt(fields, { date: '2026-10-21', time: '13:00', track: 1 })).toBe(
      undefined,
    )
  })
})

describe('toTimetableInterviewer', () => {
  it('대표자 여부와 팀 이름을 화면 값으로 옮김', () => {
    expect(
      toTimetableInterviewer({
        id: 'member-1',
        role: 'REPRESENTATIVE',
        user: { name: '김하준' },
        team: { name: '디자인팀' },
      }),
    ).toEqual({ id: 'member-1', name: '김하준', teamName: '디자인팀', isRepresentative: true })
  })

  it('팀이 없는 운영진은 팀 이름 null', () => {
    expect(
      toTimetableInterviewer({
        id: 'member-2',
        role: 'OPERATOR',
        user: { name: '최서연' },
        team: null,
      }),
    ).toEqual({ id: 'member-2', name: '최서연', teamName: null, isRepresentative: false })
  })
})
