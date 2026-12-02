import type {
  DocumentResultPhase,
  DocumentReviewPositionOption,
  RecruitmentBoardQuery,
} from '@/features/recruitment/types'

const DOCUMENT_RESULT_PAGE_SIZE = 10

const DOCUMENT_RESULTS = ['pass', 'hold', 'fail'] as const
const DOCUMENT_RESULT_STATUSES = ['all', ...DOCUMENT_RESULTS] as const
// 순위 기준(평균 점수)은 서버 담당
const DOCUMENT_RESULT_SORTS = ['rankDesc', 'rankAsc', 'nameAsc', 'nameDesc'] as const

type DocumentResult = (typeof DOCUMENT_RESULTS)[number]
type DocumentResultStatus = (typeof DOCUMENT_RESULT_STATUSES)[number]
type DocumentResultSort = (typeof DOCUMENT_RESULT_SORTS)[number]

const DOCUMENT_RESULT_STATUS_LABEL = {
  all: '전체',
  pass: '합격',
  hold: '보류',
  fail: '불합격',
} satisfies Record<DocumentResultStatus, string>

const DOCUMENT_RESULT_SORT_LABEL = {
  rankDesc: '점수 높은순',
  rankAsc: '점수 낮은순',
  nameAsc: '이름 가나다순',
  nameDesc: '이름 역순',
} satisfies Record<DocumentResultSort, string>

type DocumentResultApplicant = {
  id: string
  name: string
  // 포지션 없는 모집은 null
  positionName: string | null
  // 평가 완료 전에는 null
  rank: number | null
  // pending은 아직 평가를 저장하지 않은 운영진 수
  opinionCounts: Record<DocumentResult | 'pending', number>
  // 점수 안 쓰는 공고이거나 저장된 평가가 없으면 null
  averageScore: number | null
  // 아직 고르지 않았으면 null
  result: DocumentResult | null
  // 운영진 전원이 평가를 저장했을 때만 결과 선택 가능
  isEvaluationComplete: boolean
}

// 포지션은 서버 포지션 ID, 빈 목록은 전체 포지션
type DocumentResultQuery = RecruitmentBoardQuery<DocumentResultStatus, DocumentResultSort>

// 확정 버튼·확정 팝업·하단 바용, 필터·검색과 무관한 공고 전체 기준
type DocumentResultTotals = {
  totalCount: number
  evaluatedCount: number
  isAllEvaluated: boolean
  passCount: number
  holdCount: number
  failCount: number
  // 결과를 아직 고르지 않은 인원
  pendingCount: number
  canConfirm: boolean
}

type DocumentResultApplicantPage = {
  applicants: DocumentResultApplicant[]
  statusCounts: Record<DocumentResultStatus, number>
  // 포지션 없는 모집은 빈 목록
  positionOptions: DocumentReviewPositionOption[]
  currentPage: number
  totalPages: number
  hasPositions: boolean
  hasInterview: boolean
  // 공고의 결과 확정 시각, null은 확정 전
  confirmedAt: string | null
  // 서류 평가 단계 전에는 서버가 결과 지정·확정을 받지 않음
  resultPhase: DocumentResultPhase
  totals: DocumentResultTotals
}

type EvaluatorEvaluation = {
  // 문항 순서와 같은 순서, 그 문항 점수가 없으면 null
  scores: (number | null)[]
  // 점수를 쓰지 않는 공고면 null
  averageScore: number | null
  opinion: DocumentResult
  memo: string | null
  evaluatedAt: string | null
}

// 이전·다음 지원자, 취합 목록 앞뒤 페이지에 있으면 그 페이지
type AdjacentApplicant = { applicantId: string; page: number }

// number는 지원서 탭과 같은 문항 번호
type OpinionQuestion = { id: string; number: number; title: string }

type EvaluatorOpinion = {
  id: string
  name: string
  teamName: string | null
  // 아직 평가를 저장하지 않았으면 null
  evaluation: EvaluatorEvaluation | null
}

type ApplicantOpinions = {
  applicantId: string
  name: string
  // 지원서 사진, 없으면 사람 아이콘
  photoUrl: string | null
  positionName: string | null
  // 운영진 전원이 평가하기 전에는 null
  rank: number | null
  // 순위 기준인 공고 전체 제출 인원
  applicantCount: number
  // 이전·다음 기준인 취합 목록(탭·필터·검색 적용) 인원
  totalCount: number
  // 평가한 운영진이 없으면 null
  averageScore: number | null
  result: DocumentResult | null
  questions: OpinionQuestion[]
  evaluators: EvaluatorOpinion[]
  // 서류 평가 취합 순서상 위치, 1부터. 보던 목록에 없으면 null
  order: number | null
  previousApplicant: AdjacentApplicant | null
  nextApplicant: AdjacentApplicant | null
}

export {
  DOCUMENT_RESULT_PAGE_SIZE,
  DOCUMENT_RESULT_SORT_LABEL,
  DOCUMENT_RESULT_SORTS,
  DOCUMENT_RESULT_STATUS_LABEL,
  DOCUMENT_RESULT_STATUSES,
  DOCUMENT_RESULTS,
}
export type {
  AdjacentApplicant,
  ApplicantOpinions,
  DocumentResult,
  DocumentResultApplicant,
  DocumentResultApplicantPage,
  DocumentResultQuery,
  DocumentResultSort,
  DocumentResultStatus,
  DocumentResultTotals,
  EvaluatorEvaluation,
  EvaluatorOpinion,
  OpinionQuestion,
}
