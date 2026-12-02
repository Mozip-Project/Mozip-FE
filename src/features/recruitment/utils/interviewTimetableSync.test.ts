import { describe, expect, it } from 'vitest'
import type {
  InterviewTimetable,
  TimetableInterview,
} from '@/features/recruitment/types/interviewTimetable'
import { addTrack, moveApplicants, setInterviewers, setTrackLocation } from './interviewTimetable'
import { getTimetableOperations, replaceInterviewId } from './interviewTimetableSync'

const DATE = '2026-10-21'

function createInterview(
  id: string,
  time: string,
  track: number,
  applicantIds: string[],
): TimetableInterview {
  return {
    id,
    date: DATE,
    time,
    track,
    applicantIds,
    interviewerIds: ['member-1'],
    location: null,
  }
}

const TIMETABLE: InterviewTimetable = {
  trackCount: 2,
  days: [{ date: DATE, times: ['13:00', '13:25', '13:50'] }],
  interviews: [
    createInterview('interview-a', '13:00', 1, ['applicant-1']),
    createInterview('interview-b', '13:25', 1, ['applicant-2', 'applicant-3']),
  ],
  unassignedApplicantIds: ['applicant-4'],
}

describe('getTimetableOperations', () => {
  it('미배정 지원자를 빈 칸에 놓으면 그 칸 생성', () => {
    const next = moveApplicants(
      TIMETABLE,
      { applicantIds: ['applicant-4'], fromInterviewId: null },
      { type: 'slot', slot: { date: DATE, time: '13:50', track: 2 } },
      'local-1',
    )

    expect(getTimetableOperations(TIMETABLE, next)).toEqual([
      {
        type: 'create',
        localId: 'local-1',
        slot: { date: DATE, time: '13:50', track: 2 },
        input: {
          startAt: '2026-10-21T13:50:00+09:00',
          track: 2,
          applicationIds: ['applicant-4'],
          interviewerMemberIds: [],
        },
      },
    ])
  })

  it('미배정 지원자를 지원자가 있는 칸에 놓으면 그룹 면접으로 한 번 수정', () => {
    const next = moveApplicants(
      TIMETABLE,
      { applicantIds: ['applicant-4'], fromInterviewId: null },
      { type: 'slot', slot: { date: DATE, time: '13:00', track: 1 } },
      'local-1',
    )

    expect(getTimetableOperations(TIMETABLE, next)).toEqual([
      {
        type: 'update',
        interviewId: 'interview-a',
        input: { applicationIds: ['applicant-1', 'applicant-4'] },
      },
    ])
  })

  it('그룹 면접의 한 명을 다른 칸으로 옮기면 도착 칸에만 보냄', () => {
    const next = moveApplicants(
      TIMETABLE,
      { applicantIds: ['applicant-3'], fromInterviewId: 'interview-b' },
      { type: 'slot', slot: { date: DATE, time: '13:00', track: 1 } },
      'local-1',
    )

    expect(getTimetableOperations(TIMETABLE, next)).toEqual([
      {
        type: 'update',
        interviewId: 'interview-a',
        input: { applicationIds: ['applicant-1', 'applicant-3'] },
      },
    ])
  })

  it('1명짜리 칸에서 지원자가 있는 칸으로 옮겨도 도착 칸에만 보냄', () => {
    const next = moveApplicants(
      TIMETABLE,
      { applicantIds: ['applicant-1'], fromInterviewId: 'interview-a' },
      { type: 'slot', slot: { date: DATE, time: '13:25', track: 1 } },
      'local-1',
    )

    expect(getTimetableOperations(TIMETABLE, next)).toEqual([
      {
        type: 'update',
        interviewId: 'interview-b',
        input: { applicationIds: ['applicant-2', 'applicant-3', 'applicant-1'] },
      },
    ])
  })

  it('그룹 면접에서 한 명을 미배정으로 빼면 남은 지원자로 수정', () => {
    const next = moveApplicants(
      TIMETABLE,
      { applicantIds: ['applicant-3'], fromInterviewId: 'interview-b' },
      { type: 'unassigned' },
      'local-1',
    )

    expect(getTimetableOperations(TIMETABLE, next)).toEqual([
      { type: 'update', interviewId: 'interview-b', input: { applicationIds: ['applicant-2'] } },
    ])
  })

  it('1명짜리 칸에서 미배정으로 빼면 빈 배열로 칸 삭제', () => {
    const next = moveApplicants(
      TIMETABLE,
      { applicantIds: ['applicant-1'], fromInterviewId: 'interview-a' },
      { type: 'unassigned' },
      'local-1',
    )

    expect(getTimetableOperations(TIMETABLE, next)).toEqual([
      { type: 'update', interviewId: 'interview-a', input: { applicationIds: [] } },
    ])
  })

  it('카드째 빈 칸으로 옮기면 면접관과 함께 새 칸 생성만', () => {
    const next = moveApplicants(
      TIMETABLE,
      { applicantIds: ['applicant-1'], fromInterviewId: 'interview-a' },
      { type: 'slot', slot: { date: DATE, time: '13:50', track: 1 } },
      'local-1',
    )

    expect(getTimetableOperations(TIMETABLE, next)).toEqual([
      {
        type: 'create',
        localId: 'interview-a',
        slot: { date: DATE, time: '13:50', track: 1 },
        input: {
          startAt: '2026-10-21T13:50:00+09:00',
          track: 1,
          applicationIds: ['applicant-1'],
          interviewerMemberIds: ['member-1'],
        },
      },
    ])
  })

  it('열 추가는 늘어난 수만큼 호출', () => {
    const next = addTrack(addTrack(TIMETABLE))

    expect(getTimetableOperations(TIMETABLE, next)).toEqual([
      { type: 'addTrack' },
      { type: 'addTrack' },
    ])
  })

  it('면접관 변경은 바뀐 필드만 보냄', () => {
    const next = setInterviewers(TIMETABLE, 'interview-b', ['member-2'])

    expect(getTimetableOperations(TIMETABLE, next)).toEqual([
      { type: 'update', interviewId: 'interview-b', input: { interviewerMemberIds: ['member-2'] } },
    ])
  })

  it('열 장소는 그 열의 면접마다 수정', () => {
    const next = setTrackLocation(TIMETABLE, 1, '301호')

    expect(getTimetableOperations(TIMETABLE, next)).toEqual([
      { type: 'update', interviewId: 'interview-a', input: { location: '301호' } },
      { type: 'update', interviewId: 'interview-b', input: { location: '301호' } },
    ])
  })

  it('바뀐 게 없으면 호출 없음', () => {
    expect(getTimetableOperations(TIMETABLE, TIMETABLE)).toEqual([])
  })
})

describe('replaceInterviewId', () => {
  it('옛 id만 서버 id로 교체', () => {
    const next = replaceInterviewId(TIMETABLE, ['interview-a'], 'server-1')

    expect(next.interviews.map(({ id }) => id)).toEqual(['server-1', 'interview-b'])
  })

  it('임시 id가 이미 앞선 서버 id로 바뀌었으면 그 id를 교체', () => {
    const next = replaceInterviewId(TIMETABLE, ['local-1', 'interview-b'], 'server-2')

    expect(next.interviews.map(({ id }) => id)).toEqual(['interview-a', 'server-2'])
  })
})
