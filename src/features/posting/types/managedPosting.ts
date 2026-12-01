import type { PostingStatus } from '@/gql/graphql'

// TODO: 공고 관리 API 명세 확정 후 상태 값을 서버 enum으로 교체
const MANAGED_POSTING_STATUSES = ['published', 'draft', 'closed'] as const

type ManagedPostingStatus = (typeof MANAGED_POSTING_STATUSES)[number]

const MANAGED_POSTING_STATUS_LABEL = {
  published: '진행 중',
  draft: '작성 중',
  closed: '종료된 공고',
} satisfies Record<ManagedPostingStatus, string>

// 명세의 공고 관리 탭별 조회 상태
const MANAGED_POSTING_TAB_STATUSES = {
  published: ['RECRUITING', 'DOC_REVIEW', 'DOC_RESULT_NOTICE', 'INTERVIEW', 'FINAL_RESULT'],
  draft: ['DRAFT'],
  closed: ['ENDED'],
} as const satisfies Record<ManagedPostingStatus, readonly PostingStatus[]>

// UP하면 최신순 맨 위로 이동
const POSTING_UP_RANK = 1

// TODO: 모집 단계 API 명세 확정 후 서버 enum으로 교체
// MVP의 면접 모집은 서류 결과 안내까지, 면접 평가·최종 결과 단계는 이후 확장
const INTERVIEW_RECRUITMENT_STAGES = [
  'posting',
  'application',
  'documentReview',
  'documentResult',
] as const

const NO_INTERVIEW_RECRUITMENT_STAGES = [
  'posting',
  'application',
  'documentReview',
  'finalResult',
] as const

type InterviewRecruitmentStage = (typeof INTERVIEW_RECRUITMENT_STAGES)[number]
type NoInterviewRecruitmentStage = (typeof NO_INTERVIEW_RECRUITMENT_STAGES)[number]

type RecruitmentStage = InterviewRecruitmentStage | NoInterviewRecruitmentStage

// 완료일은 해당 단계를 마친 뒤에만 존재, 마감·발표일 null은 모집 일정 입력 전인 작성 중 공고
type RecruitmentSchedule = {
  postingCompletedAt: string | null
  applicationDeadline: string | null
  documentReviewCompletedAt: string | null
  documentResultDate: string | null
  // 면접 모집은 MVP 단계에 없지만 최종 결과 단계 확장용으로 유지
  finalResultDate: string | null
}

type RecruitmentProgress =
  | { hasInterview: true; stage: InterviewRecruitmentStage; schedule: RecruitmentSchedule }
  | { hasInterview: false; stage: NoInterviewRecruitmentStage; schedule: RecruitmentSchedule }

type ManagedPostingBase = {
  id: string
  title: string
  progress: RecruitmentProgress
}

// 최신순 순위는 진행 중 공고만 존재, UP은 지원 접수 중인 공고만 가능
type ManagedPosting =
  | (ManagedPostingBase & { status: 'published'; canUp: boolean })
  | (ManagedPostingBase & { status: Exclude<ManagedPostingStatus, 'published'> })

export {
  INTERVIEW_RECRUITMENT_STAGES,
  MANAGED_POSTING_STATUSES,
  MANAGED_POSTING_STATUS_LABEL,
  MANAGED_POSTING_TAB_STATUSES,
  NO_INTERVIEW_RECRUITMENT_STAGES,
  POSTING_UP_RANK,
}
export type {
  InterviewRecruitmentStage,
  ManagedPosting,
  ManagedPostingStatus,
  NoInterviewRecruitmentStage,
  RecruitmentProgress,
  RecruitmentSchedule,
  RecruitmentStage,
}
