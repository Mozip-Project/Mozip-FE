import type { StepperStatus } from '@/components/ui/Stepper/stepper'
import {
  INTERVIEW_RECRUITMENT_STAGES,
  NO_INTERVIEW_RECRUITMENT_STAGES,
  type RecruitmentProgress,
  type RecruitmentSchedule,
  type RecruitmentStage,
} from '@/features/posting/types/managedPosting'
import { formatMonthDayWithWeekday } from '@/utils/date'

type RecruitmentStep = {
  stage: RecruitmentStage
  label: string
  status: StepperStatus
  dateLabel: string | null
}

const STAGE_LABEL = {
  posting: '공고 작성',
  application: '지원 접수',
  documentReview: '서류 평가',
  documentResult: '서류 결과',
  finalResult: '최종 결과',
} satisfies Record<RecruitmentStage, string>

// 작성 중 공고 spec 문구, 모집 일정 입력 전이라 날짜 없음
const UNSCHEDULED_LABEL = '일정 미정'

function formatDone(date: string | null) {
  return date ? `${formatMonthDayWithWeekday(date)} 완료` : null
}

function formatScheduled(date: string | null, suffix: '마감' | '발표') {
  return date ? `${formatMonthDayWithWeekday(date)} ${suffix}` : UNSCHEDULED_LABEL
}

// 마감·발표일은 지나면 완료로, 서류 평가는 진행 중이어도 결과 확정일 표시
function getStepDateLabel(
  stage: RecruitmentStage,
  status: StepperStatus,
  schedule: RecruitmentSchedule,
) {
  const isDone = status === 'done'

  switch (stage) {
    case 'posting':
      return isDone ? formatDone(schedule.postingCompletedAt) : null
    case 'application':
      return isDone
        ? formatDone(schedule.applicationDeadline)
        : formatScheduled(schedule.applicationDeadline, '마감')
    case 'documentReview':
      return status === 'upcoming' ? null : formatDone(schedule.documentReviewCompletedAt)
    case 'documentResult':
      return isDone
        ? formatDone(schedule.documentResultDate)
        : formatScheduled(schedule.documentResultDate, '발표')
    case 'finalResult':
      return isDone
        ? formatDone(schedule.finalResultDate)
        : formatScheduled(schedule.finalResultDate, '발표')
  }
}

function getStepStatus(index: number, currentIndex: number): StepperStatus {
  if (index < currentIndex) {
    return 'done'
  }

  return index === currentIndex ? 'current' : 'upcoming'
}

// 면접 여부와 관계없이 4단계, 마지막 단계만 서류 결과·최종 결과로 구분
function getRecruitmentSteps({
  stage,
  hasInterview,
  schedule,
}: RecruitmentProgress): RecruitmentStep[] {
  const stages: readonly RecruitmentStage[] = hasInterview
    ? INTERVIEW_RECRUITMENT_STAGES
    : NO_INTERVIEW_RECRUITMENT_STAGES
  const currentIndex = stages.indexOf(stage)

  return stages.map((stepStage, index) => {
    const status = getStepStatus(index, currentIndex)

    return {
      stage: stepStage,
      label: STAGE_LABEL[stepStage],
      status,
      dateLabel: getStepDateLabel(stepStage, status, schedule),
    }
  })
}

// 게시 검증으로 게시 후에는 날짜가 있어 작성 중 공고 외에는 나오지 않는 값
function formatGuideDate(date: string | null) {
  return date ? formatMonthDayWithWeekday(date) : '일정 미정'
}

function getRecruitmentStageGuideMessage({ stage, hasInterview, schedule }: RecruitmentProgress) {
  const documentResultDate = formatGuideDate(schedule.documentResultDate)
  const finalResultDate = formatGuideDate(schedule.finalResultDate)

  switch (stage) {
    case 'posting':
      return '공고 작성을 완료해 주세요'
    case 'application':
      return `지원 접수가 ${formatGuideDate(schedule.applicationDeadline)}에 마감돼요`
    case 'documentReview':
      // 면접 없는 모집은 서류 평가 뒤 바로 최종 결과
      return hasInterview
        ? `${documentResultDate}에 서류 결과가 안내될 예정이에요`
        : `${finalResultDate}에 최종 결과가 안내될 예정이에요`
    case 'documentResult':
      return `${documentResultDate}까지 서류 결과를 안내해 주세요`
    case 'finalResult':
      return `${finalResultDate}까지 최종 결과를 안내해 주세요`
  }
}

export { getRecruitmentStageGuideMessage, getRecruitmentSteps }
export type { RecruitmentStep }
