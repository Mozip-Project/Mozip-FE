'use client'

import { useParams } from 'next/navigation'
import AlertCircleIcon from '@/assets/icons/alertCircle.svg'
import { EmptyState } from '@/components/ui/EmptyState/emptyState'
import { PageHeader } from '@/components/ui/PageHeader/pageHeader'
import { useInterviewTimetableData } from '@/features/recruitment/hooks/useInterviewTimetableData'
import { InterviewTimetableBoard } from './interviewTimetableBoard'
import { InterviewTimetableSkeleton } from './interviewTimetableSkeleton'

function InterviewTimetableContent() {
  const { postingId } = useParams<{ postingId: string }>()
  const { data, isError } = useInterviewTimetableData(postingId)

  // TODO: 조회 실패 화면 디자이너 확인, 지금은 다른 운영진 목록 화면과 같은 안내
  if (isError) {
    return (
      <>
        <PageHeader title="면접 타임테이블" />
        <div role="alert">
          <EmptyState
            icon={<AlertCircleIcon className="size-7" />}
            title="타임테이블을 불러오지 못했어요"
          />
        </div>
      </>
    )
  }

  if (!data) {
    return <InterviewTimetableSkeleton />
  }

  // 처음 응답만 넘김, 이후 화면 상태가 기준이고 실패·다시 생성·수정 취소 때만 서버 값으로 교체
  // 재조회마다 덮으면 저장 중인 이동이 사라짐, 다른 운영진 변경 반영(폴링)은 범위 밖
  return (
    <InterviewTimetableBoard
      postingId={postingId}
      initialTimetable={data.timetable}
      initialStatus={data.status}
      applicants={data.applicants}
      interviewers={data.interviewers}
      interviewRuleLabel={data.interviewRuleLabel}
    />
  )
}

export { InterviewTimetableContent }
