import type { InterviewTimetable, TimetableInterview } from '@/features/recruitment/types'
import type { InterviewInput } from '@/gql/graphql'
import { toSeoulDateTime } from '@/utils/date'

// 화면에서 바꾼 결과를 서버 호출로 옮긴 것, create의 localId는 화면에서 만든 임시 id
type TimetableOperation =
  | { type: 'addTrack'; date: string }
  | { type: 'update'; interviewId: string; input: InterviewInput }
  | { type: 'create'; localId: string; input: InterviewInput }

function hasSameIds(a: string[], b: string[]) {
  return a.length === b.length && a.every((id) => b.includes(id))
}

function isSameSlot(a: TimetableInterview, b: TimetableInterview) {
  return a.date === b.date && a.time === b.time && a.track === b.track
}

function getChangedInput(prev: TimetableInterview, next: TimetableInterview) {
  const input: InterviewInput = {}
  if (!hasSameIds(prev.applicantIds, next.applicantIds)) {
    input.applicationIds = next.applicantIds
  }
  if (!hasSameIds(prev.interviewerIds, next.interviewerIds)) {
    input.interviewerMemberIds = next.interviewerIds
  }
  if (prev.location !== next.location) {
    input.location = next.location
  }
  return Object.keys(input).length > 0 ? input : null
}

function toCreateInput(interview: TimetableInterview): InterviewInput {
  return {
    startAt: toSeoulDateTime(interview.date, interview.time),
    track: interview.track,
    applicationIds: interview.applicantIds,
    interviewerMemberIds: interview.interviewerIds,
    ...(interview.location !== null && { location: interview.location }),
  }
}

// 이미 다른 칸에 있는 지원자는 서버가 거절해 지원자를 빼는 호출 먼저, 넣는 호출은 그 뒤
// 칸 자리가 바뀐 면접(카드째 이동)은 서버가 자리를 못 옮겨 원래 칸을 비우고 새 칸으로 생성
function getTimetableOperations(
  prev: InterviewTimetable,
  next: InterviewTimetable,
): TimetableOperation[] {
  const addTracks = next.days.flatMap(({ date, trackCount }) => {
    const prevTrackCount = prev.days.find((day) => day.date === date)?.trackCount ?? trackCount
    return Array.from({ length: Math.max(trackCount - prevTrackCount, 0) }, () => ({
      type: 'addTrack' as const,
      date,
    }))
  })

  const nextById = new Map(next.interviews.map((interview) => [interview.id, interview]))
  const prevById = new Map(prev.interviews.map((interview) => [interview.id, interview]))
  const removedIds = new Set<string>()

  const removals = prev.interviews.flatMap((prevInterview): TimetableOperation[] => {
    const nextInterview = nextById.get(prevInterview.id)
    if (!nextInterview || !isSameSlot(prevInterview, nextInterview)) {
      return [{ type: 'update', interviewId: prevInterview.id, input: { applicationIds: [] } }]
    }
    const hasLostApplicant = prevInterview.applicantIds.some(
      (id) => !nextInterview.applicantIds.includes(id),
    )
    const input = hasLostApplicant ? getChangedInput(prevInterview, nextInterview) : null
    if (!input) {
      return []
    }
    removedIds.add(prevInterview.id)
    return [{ type: 'update', interviewId: prevInterview.id, input }]
  })

  const additions = next.interviews.flatMap((nextInterview): TimetableOperation[] => {
    const prevInterview = prevById.get(nextInterview.id)
    if (!prevInterview || !isSameSlot(prevInterview, nextInterview)) {
      return [{ type: 'create', localId: nextInterview.id, input: toCreateInput(nextInterview) }]
    }
    if (removedIds.has(nextInterview.id)) {
      return []
    }
    const input = getChangedInput(prevInterview, nextInterview)
    return input ? [{ type: 'update', interviewId: nextInterview.id, input }] : []
  })

  return [...addTracks, ...removals, ...additions]
}

// 생성 응답으로 받은 id로 화면의 임시 id 교체
function replaceInterviewId(
  timetable: InterviewTimetable,
  localId: string,
  serverId: string,
): InterviewTimetable {
  return {
    ...timetable,
    interviews: timetable.interviews.map((interview) =>
      interview.id === localId ? { ...interview, id: serverId } : interview,
    ),
  }
}

export { getTimetableOperations, replaceInterviewId }
export type { TimetableOperation }
