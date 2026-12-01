import type { AttachmentItem } from '@/components/ui/AttachmentItem/attachmentItem'
import type { PostingPosition, PostingQuestion } from '@/features/posting/types'
import type { DocResult, FinalResult } from '@/gql/graphql'
import type { ComponentProps } from 'react'

const DOCUMENT_REVIEW_PAGE_SIZE = 10

// 지원서 상세 조회에서 지원서가 없을 때의 에러 코드
const APPLICATION_NOT_FOUND_CODE = 'APPLICATION_404'

const DOCUMENT_REVIEW_STATUSES = ['all', 'pending', 'done'] as const
const DOCUMENT_REVIEW_POSITIONS = ['design', 'development', 'planning'] as const
const DOCUMENT_REVIEW_SORTS = ['submittedDesc', 'submittedAsc', 'nameAsc', 'nameDesc'] as const

type DocumentReviewStatus = (typeof DOCUMENT_REVIEW_STATUSES)[number]
type DocumentReviewPosition = (typeof DOCUMENT_REVIEW_POSITIONS)[number]
type DocumentReviewSort = (typeof DOCUMENT_REVIEW_SORTS)[number]

const DOCUMENT_REVIEW_STATUS_LABEL = {
  all: '전체',
  pending: '평가 전',
  done: '평가 완료',
} satisfies Record<DocumentReviewStatus, string>

const DOCUMENT_REVIEW_POSITION_LABEL = {
  design: '디자인',
  development: '개발',
  planning: '기획',
} satisfies Record<DocumentReviewPosition, string>

const DOCUMENT_REVIEW_SORT_LABEL = {
  submittedDesc: '제출일 최신순',
  submittedAsc: '제출일 오래된 순',
  nameAsc: '이름 가나다순',
  nameDesc: '이름 역순',
} satisfies Record<DocumentReviewSort, string>

// 평가 버튼, 결과 확정 뒤에는 평가 보기만 가능
type DocumentReviewAction = 'evaluate' | 'edit' | 'view'

type DocumentReviewApplicant = {
  id: string
  name: string
  // 포지션 없는 모집은 null
  positionName: string | null
  submittedAt: string | null
  action: DocumentReviewAction
}

// 탭·포지션·정렬·검색·페이지를 URL로 관리하는 모집 관리 목록 공통 조건
type RecruitmentBoardQuery<
  TStatus extends string,
  TSort extends string,
  TPosition extends string = DocumentReviewPosition,
> = {
  status: TStatus
  positions: readonly TPosition[]
  sort: TSort
  keyword: string
  page: number
}

// 포지션은 서버 포지션 ID, 빈 목록은 전체 포지션
type DocumentReviewQuery = RecruitmentBoardQuery<DocumentReviewStatus, DocumentReviewSort, string>

type DocumentReviewPositionOption = {
  value: string
  label: string
  count: number
}

type DocumentReviewApplicantPage = {
  applicants: DocumentReviewApplicant[]
  statusCounts: Record<DocumentReviewStatus, number>
  // 포지션 없는 모집은 빈 목록
  positionOptions: DocumentReviewPositionOption[]
  currentPage: number
  totalPages: number
  hasPositions: boolean
}

type ScoreQuestion = {
  id: string
  // 지원서 카드와 같은 문항 번호
  number: number
  label: string
}

const APPLICANT_MANAGEMENT_PAGE_SIZE = 10

const APPLICANT_ALL_POSITIONS_TAB = 'all'

// 전체 탭 또는 공고마다 다른 서버 포지션 ID
type ApplicantPositionTab = string

type ManagedApplicant = {
  id: string
  name: string
  // 포지션 없는 모집은 null
  positionName: string | null
  documentResult: DocResult
  finalResult: FinalResult
}

// 결과 칩 표시 기준, 확정 전에는 서버 결과가 있어도 숨김
type DocumentResultPhase = 'beforeReview' | 'inReview' | 'confirmed'

type ApplicantManagementQuery = RecruitmentBoardQuery<ApplicantPositionTab, DocumentReviewSort>

type ApplicantManagementPage = {
  applicants: ManagedApplicant[]
  positionTabs: { value: ApplicantPositionTab; label: string; count: number }[]
  currentPage: number
  totalPages: number
  hasInterview: boolean
  hasPositions: boolean
  resultPhase: DocumentResultPhase
}

// 지원서 작성 화면·공고 미리보기가 쓰는 지원서 양식
type ApplicationFormPosting = {
  title: string
  // null은 포지션 없는 모집
  positions: PostingPosition[] | null
  // 포지션 없는 모집의 문항, 포지션별 모집은 positions 안에 있음
  questions: PostingQuestion[]
  requiresProfilePhoto: boolean
}

type ActivityColumn = 'name' | 'period' | 'role' | 'achievement'

// 지원자가 끈 항목이나 비운 칸은 값 없음
type Activity = Partial<Record<ActivityColumn, string>>

type FileLinkAttachment = Omit<ComponentProps<typeof AttachmentItem>, 'className'> & {
  id: string
}

type QuestionHeaderContent = {
  number: number
  title: string
  required: boolean
  description: string | null
}

type QuestionCard =
  | {
      type: 'text'
      id: string
      header: QuestionHeaderContent
      answer: string
      maxLength: number
    }
  | {
      type: 'activity'
      id: string
      header: QuestionHeaderContent
      columns: ActivityColumn[]
      activities: Activity[]
    }
  | {
      type: 'fileLink'
      id: string
      header: QuestionHeaderContent
      attachments: FileLinkAttachment[]
    }

// 지원서 작성 화면의 지원자 프로필, 휴대폰 번호는 가운데를 가린 값
type ApplicantProfile = {
  name: string
  savedPhotoUrl: string | null
  maskedPhone: string
  university: string
  // 스키마상 nullable, 없으면 프로필 카드에서 줄 숨김
  email: string | null
}

// 내 지원 카드, passed·failed는 3단계 결과(면접 있으면 서류, 없으면 최종)를 받은 상태
type MyApplicationStage = 'submitted' | 'docReview' | 'passed' | 'failed'

type MyApplication = {
  id: string
  postingTitle: string
  // 포지션 없는 모집이면 null
  positionName: string | null
  organizationName: string
  hasInterview: boolean
  submittedAt: string
  stage: MyApplicationStage
  // 3단계 결과 발표일, 운영진이 정하기 전이면 null
  resultDate: string | null
  interviewAt: string | null
}

export {
  APPLICANT_ALL_POSITIONS_TAB,
  APPLICANT_MANAGEMENT_PAGE_SIZE,
  APPLICATION_NOT_FOUND_CODE,
  DOCUMENT_REVIEW_PAGE_SIZE,
  DOCUMENT_REVIEW_POSITION_LABEL,
  DOCUMENT_REVIEW_POSITIONS,
  DOCUMENT_REVIEW_SORT_LABEL,
  DOCUMENT_REVIEW_SORTS,
  DOCUMENT_REVIEW_STATUS_LABEL,
  DOCUMENT_REVIEW_STATUSES,
}
export type {
  Activity,
  ActivityColumn,
  ApplicantManagementPage,
  ApplicantManagementQuery,
  ApplicantPositionTab,
  ApplicantProfile,
  ApplicationFormPosting,
  DocumentResultPhase,
  DocumentReviewAction,
  DocumentReviewApplicant,
  DocumentReviewApplicantPage,
  DocumentReviewPosition,
  DocumentReviewPositionOption,
  DocumentReviewQuery,
  DocumentReviewSort,
  DocumentReviewStatus,
  FileLinkAttachment,
  ManagedApplicant,
  MyApplication,
  MyApplicationStage,
  QuestionCard,
  RecruitmentBoardQuery,
  ScoreQuestion,
}
