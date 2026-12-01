import type {
  InterviewTimetable,
  TimetableApplicant,
  TimetableInterview,
  TimetableInterviewer,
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

// 배정된 지원자와 미배정 지원자를 합쳐 화면의 지원자 목록으로, 확정·수정 상태도 함께
function toInterviewTimetable(fields: InterviewTimetableFieldsFragment) {
  const interviews = fields.days.flatMap(({ slots }) =>
    slots.flatMap(({ interviews }) => interviews),
  )
  const applications = [...interviews.flatMap(({ applicants }) => applicants), ...fields.unassigned]
  const applicants = [
    ...new Map(applications.map((application) => [application.id, application])).values(),
  ].map(toTimetableApplicant)

  const timetable: InterviewTimetable = {
    days: fields.days.map(({ date, trackCount, slots }) => ({
      date,
      times: slots.map(({ startAt }) => toSlotTime(startAt).time),
      trackCount,
    })),
    interviews: interviews.map(toTimetableInterview),
    unassignedApplicantIds: fields.unassigned.map(({ id }) => id),
  }

  const status: TimetableStatus = {
    isConfirmed: fields.confirmedAt !== null,
    isEditing: fields.isEditing,
  }

  return { timetable, applicants, status }
}

function toTimetableInterviewer(member: TimetableMember): TimetableInterviewer {
  return {
    id: member.id,
    name: member.user.name,
    teamName: member.team?.name ?? null,
    isRepresentative: member.role === 'REPRESENTATIVE',
  }
}

export { toInterviewTimetable, toTimetableInterviewer }
export type { TimetableStatus }
