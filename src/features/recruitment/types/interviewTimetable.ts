type TimetableSlotTime = {
  date: string
  time: string
}

type TimetableSlot = TimetableSlotTime & {
  // 같은 시간에 동시에 진행하는 면접 열, 1부터
  track: number
}

type TimetableApplicant = {
  id: string
  name: string
  positionName: string | null
  availableTimes: TimetableSlotTime[]
}

type TimetableInterviewer = {
  id: string
  name: string
  teamName: string | null
  isRepresentative: boolean
}

type TimetableInterview = TimetableSlot & {
  id: string
  applicantIds: string[]
  interviewerIds: string[]
  // 확정 후 입력, 그룹 면접은 칸 하나로 공유
  location: string | null
}

type TimetableDay = {
  date: string
  times: string[]
}

type InterviewTimetable = {
  // 면접실 열 수, 모든 날짜에 같이 적용
  trackCount: number
  days: TimetableDay[]
  interviews: TimetableInterview[]
  unassignedApplicantIds: string[]
}

// 옮길 지원자와 출발 면접, 미배정 바에서 출발하면 null
type TimetableMoveItem = {
  applicantIds: string[]
  fromInterviewId: string | null
}

type TimetableMoveTarget = { type: 'slot'; slot: TimetableSlot } | { type: 'unassigned' }

export type {
  InterviewTimetable,
  TimetableApplicant,
  TimetableDay,
  TimetableInterview,
  TimetableInterviewer,
  TimetableMoveItem,
  TimetableMoveTarget,
  TimetableSlot,
  TimetableSlotTime,
}
