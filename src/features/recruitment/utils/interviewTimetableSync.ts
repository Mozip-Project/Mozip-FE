import type {
  InterviewTimetable,
  TimetableInterview,
  TimetableSlot,
} from '@/features/recruitment/types/interviewTimetable'
import type { InterviewInput } from '@/gql/graphql'
import { toSeoulDateTime } from '@/utils/date'

// 화면에서 바꾼 결과를 서버 호출로 옮긴 것, create의 localId는 화면에서 만든 임시 id
// create의 slot은 응답(타임테이블 전체)에서 새 칸 id를 찾는 자리
type TimetableOperation =
  | { type: 'addTrack' }
  | { type: 'update'; interviewId: string; input: InterviewInput }
  | { type: 'create'; localId: string; slot: TimetableSlot; input: InterviewInput }

function hasSameIds(a: string[], b: string[]) {
  return a.length === b.length && a.every((id) => b.includes(id))
}

function isSameSlot(a: TimetableInterview, b: TimetableInterview) {
  return a.date === b.date && a.time === b.time && a.track === b.track
}

// 지원자는 들어온 칸에만 보냄, 빠져나간 칸은 서버가 알아서 제외
function getChangedInput(prev: TimetableInterview, next: TimetableInterview) {
  const input: InterviewInput = {}
  if (next.applicantIds.some((id) => !prev.applicantIds.includes(id))) {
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

// 다른 칸으로 옮기면 도착 칸에만 보내고 원래 칸은 서버가 빼고 비면 삭제
// 미배정 바로 빼면 서버가 알 수 없어 원래 칸을 남은 지원자로 수정, 다 빠지면 빈 배열로 삭제
// 칸 자리가 바뀐 면접(카드째 이동)은 서버가 자리를 못 옮겨 새 칸으로 생성
function getTimetableOperations(
  prev: InterviewTimetable,
  next: InterviewTimetable,
): TimetableOperation[] {
  const addTracks = Array.from(
    { length: Math.max(next.trackCount - prev.trackCount, 0) },
    (): TimetableOperation => ({ type: 'addTrack' }),
  )

  const nextById = new Map(next.interviews.map((interview) => [interview.id, interview]))
  const prevById = new Map(prev.interviews.map((interview) => [interview.id, interview]))
  const unassignedIds = new Set(next.unassignedApplicantIds)

  const unassigns = prev.interviews.flatMap((prevInterview): TimetableOperation[] => {
    const nextInterview = nextById.get(prevInterview.id)
    const remainingIds =
      nextInterview && isSameSlot(prevInterview, nextInterview) ? nextInterview.applicantIds : []
    const hasUnassigned = prevInterview.applicantIds.some(
      (id) => !remainingIds.includes(id) && unassignedIds.has(id),
    )
    return hasUnassigned
      ? [{ type: 'update', interviewId: prevInterview.id, input: { applicationIds: remainingIds } }]
      : []
  })

  const arrivals = next.interviews.flatMap((nextInterview): TimetableOperation[] => {
    const prevInterview = prevById.get(nextInterview.id)
    if (!prevInterview || !isSameSlot(prevInterview, nextInterview)) {
      const { date, time, track } = nextInterview
      return [
        {
          type: 'create',
          localId: nextInterview.id,
          slot: { date, time, track },
          input: toCreateInput(nextInterview),
        },
      ]
    }
    const input = getChangedInput(prevInterview, nextInterview)
    return input ? [{ type: 'update', interviewId: nextInterview.id, input }] : []
  })

  return [...addTracks, ...unassigns, ...arrivals]
}

// 생성 응답으로 받은 id로 화면의 옛 id 교체
// 같은 카드를 응답 전에 또 옮기면 앞선 응답이 이미 서버 id로 바꿔 둬 그 id도 함께 교체
function replaceInterviewId(
  timetable: InterviewTimetable,
  staleIds: readonly string[],
  serverId: string,
): InterviewTimetable {
  return {
    ...timetable,
    interviews: timetable.interviews.map((interview) =>
      staleIds.includes(interview.id) ? { ...interview, id: serverId } : interview,
    ),
  }
}

export { getTimetableOperations, replaceInterviewId }
export type { TimetableOperation }
