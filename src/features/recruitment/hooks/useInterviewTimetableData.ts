import {
  useInterviewTimetablePostingQuery,
  useInterviewTimetableQuery,
  useTimetableInterviewersQuery,
} from '@/features/recruitment/api/organizer/queries'
import {
  toInterviewTimetable,
  toTimetableInterviewer,
} from '@/features/recruitment/utils/interviewTimetableResponse'

// 면접 N분 · 쉬는 시간 N분, 공고에 값이 없는 항목은 생략
function formatInterviewRule(interviewMinutes: number | null, breakMinutes: number | null) {
  return [
    interviewMinutes !== null && `면접 ${interviewMinutes}분`,
    breakMinutes !== null && `쉬는 시간 ${breakMinutes}분`,
  ]
    .filter(Boolean)
    .join(' · ')
}

// 타임테이블·면접 규칙·면접관 후보를 모두 받은 뒤 화면 값으로
function useInterviewTimetableData(postingId: string) {
  const timetableQuery = useInterviewTimetableQuery(postingId)
  const postingQuery = useInterviewTimetablePostingQuery(postingId)
  const interviewersQuery = useTimetableInterviewersQuery(postingQuery.data?.organization.id)

  const isError = timetableQuery.isError || postingQuery.isError || interviewersQuery.isError

  // 지난 캐시로 화면을 시작하지 않도록 들어온 뒤 받은 응답만 사용
  const timetable = timetableQuery.isFetchedAfterMount ? timetableQuery.data : undefined

  if (!timetable || !postingQuery.data || !interviewersQuery.data) {
    return { data: undefined, isError }
  }

  const { interviewMinutes, breakMinutes } = postingQuery.data

  return {
    data: {
      ...toInterviewTimetable(timetable),
      interviewers: interviewersQuery.data.map(toTimetableInterviewer),
      interviewRuleLabel: formatInterviewRule(interviewMinutes, breakMinutes),
    },
    isError,
  }
}

export { useInterviewTimetableData }
