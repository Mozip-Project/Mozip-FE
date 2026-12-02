import type {
  ResultNoticeTarget,
  ResultNoticeVariable,
} from '@/features/recruitment/types/resultNotice'

type NoticeVariablePosting = {
  hasInterview: boolean
  noPosition: boolean
  timetableConfirmedAt: string | null
}

// 서버가 변수 목록을 주지 않아 명세의 치환 범위로 계산
// 면접 일시·장소는 면접 공고 서류 합격자만, 서버가 확정 전 발송을 막아 타임테이블 확정 후부터
function getNoticeVariables(
  target: ResultNoticeTarget,
  { hasInterview, noPosition, timetableConfirmedAt }: NoticeVariablePosting,
) {
  const variables: ResultNoticeVariable[] = ['이름']

  if (!noPosition) {
    variables.push('포지션')
  }
  if (hasInterview && target === 'pass' && timetableConfirmedAt) {
    variables.push('면접 일시', '면접 장소')
  }
  return variables
}

export { getNoticeVariables }
