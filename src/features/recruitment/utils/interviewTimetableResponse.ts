import type {
  InterviewTimetable,
  TimetableApplicant,
  TimetableDay,
  TimetableInterview,
  TimetableInterviewer,
  TimetableSlot,
  TimetableSlotTime,
} from '@/features/recruitment/types/interviewTimetable'
import type {
  InterviewTimetableFieldsFragment,
  TimetableApplicationFieldsFragment,
  TimetableInterviewersQuery,
  TimetableInterviewFieldsFragment,
} from '@/gql/graphql'
import { getSeoulIsoDate, getSeoulTime } from '@/utils/date'

type TimetableMember = TimetableInterviewersQuery['members'][number]

type TimetableStatus = {
  isConfirmed: boolean
  // 확정 후 수정 모드
  isEditing: boolean
}

// 서버 시간대 표기(+09:00, Z)와 무관하게 한국 날짜·시각으로
function toSlotTime(dateTime: string): TimetableSlotTime {
  const date = new Date(dateTime)
  return { date: getSeoulIsoDate(date), time: getSeoulTime(date) }
}

function toTimetableApplicant(application: TimetableApplicationFieldsFragment): TimetableApplicant {
  return {
    id: application.id,
    name: application.user.name,
    positionName: application.position?.name ?? null,
    availableTimes: application.availableTimes.map(toSlotTime),
  }
}

function toTimetableInterview(interview: TimetableInterviewFieldsFragment): TimetableInterview {
  return {
    id: interview.id,
    ...toSlotTime(interview.startAt),
    track: interview.track,
    applicantIds: interview.applicants.map(({ id }) => id),
    interviewerIds: interview.interviewers.map(({ id }) => id),
    location: interview.location,
  }
}

// 서버는 전체 블록을 시간순 한 목록으로 줘 한국 날짜별로 묶음
function toTimetableDays(slots: InterviewTimetableFieldsFragment['slots']): TimetableDay[] {
  const timesByDate = new Map<string, string[]>()
  for (const { startAt } of slots) {
    const { date, time } = toSlotTime(startAt)
    timesByDate.set(date, [...(timesByDate.get(date) ?? []), time])
  }
  return [...timesByDate].map(([date, times]) => ({ date, times }))
}

// 배정된 지원자와 미배정 지원자를 합쳐 화면의 지원자 목록으로, 확정·수정 상태도 함께
function toInterviewTimetable(fields: InterviewTimetableFieldsFragment) {
  const applications = [
    ...fields.interviews.flatMap(({ applicants }) => applicants),
    ...fields.unassignedApplicants,
  ]
  const applicants = [
    ...new Map(applications.map((application) => [application.id, application])).values(),
  ].map(toTimetableApplicant)

  const timetable: InterviewTimetable = {
    trackCount: fields.trackCount,
    days: toTimetableDays(fields.slots),
    interviews: fields.interviews.map(toTimetableInterview),
    unassignedApplicantIds: fields.unassignedApplicants.map(({ id }) => id),
  }

  const status: TimetableStatus = {
    isConfirmed: fields.confirmedAt !== null,
    isEditing: fields.editing,
  }

  return { timetable, applicants, status }
}

// 칸 생성 응답은 타임테이블 전체라 보낸 자리(날짜·시각·열)의 칸 id를 찾음
function findInterviewIdAt(fields: InterviewTimetableFieldsFragment, slot: TimetableSlot) {
  return fields.interviews
    .map(toTimetableInterview)
    .find(
      ({ date, time, track }) => date === slot.date && time === slot.time && track === slot.track,
    )?.id
}

function toTimetableInterviewer(member: TimetableMember): TimetableInterviewer {
  return {
    id: member.id,
    name: member.user.name,
    teamName: member.team?.name ?? null,
    isRepresentative: member.role === 'REPRESENTATIVE',
  }
}

export { findInterviewIdAt, toInterviewTimetable, toTimetableInterviewer }
export type { TimetableStatus }
