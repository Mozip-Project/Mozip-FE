import type {
  PostingQuestionActivityField,
  PostingFileType,
} from '@/features/posting/schemas/postingFormSchema'
import type { FileType, OrganizationField, OrganizationType } from '@/gql/graphql'
import type { Route } from 'next'

const POSTING_SCOPES = ['campus', 'union'] as const
const POSTING_ACTIVITY_TYPES = ['club', 'society', 'studentCouncil'] as const
const POSTING_ACTIVITY_FIELDS = [
  'academic',
  'it',
  'design',
  'performance',
  'sports',
  'culture',
  'volunteer',
  'language',
  'business',
  'religion',
  'etc',
] as const

type PostingScope = (typeof POSTING_SCOPES)[number]
type PostingActivityType = (typeof POSTING_ACTIVITY_TYPES)[number]
type PostingActivityField = (typeof POSTING_ACTIVITY_FIELDS)[number]

const POSTING_SCOPE_LABEL = {
  campus: '교내 공고',
  union: '연합 공고',
} satisfies Record<PostingScope, string>

const POSTING_ACTIVITY_TYPE_LABEL = {
  club: '동아리',
  society: '학회',
  studentCouncil: '학생회',
} satisfies Record<PostingActivityType, string>

const POSTING_ACTIVITY_FIELD_LABEL = {
  academic: '학술 · 스터디',
  it: 'IT · 개발',
  design: '디자인 · 미디어',
  performance: '공연 · 음악',
  sports: '체육 · 스포츠',
  culture: '문화 · 취미',
  volunteer: '봉사 · 사회참여',
  language: '어학 · 국제교류',
  business: '창업 · 비즈니스',
  religion: '종교',
  etc: '기타',
} satisfies Record<PostingActivityField, string>

// 빈 배열은 해당 항목 전체(필터 없음)
type PostingFilterValues = {
  scopes: PostingScope[]
  activityTypes: PostingActivityType[]
  activityFields: PostingActivityField[]
}

// TODO: 공고 목록 API 명세 확정 후 정렬 값을 서버 enum으로 교체
const POSTING_SORTS = ['latest', 'deadline'] as const

type PostingSort = (typeof POSTING_SORTS)[number]

const POSTING_SORT_LABEL = {
  latest: '최신순',
  deadline: '마감 임박순',
} satisfies Record<PostingSort, string>

type PostingListQuery = PostingFilterValues & {
  keyword: string
  sort: PostingSort
  page: number
}

// 공고 작성 명세의 면접 블록 단위
const INTERVIEW_SLOT_MINUTES = 30

// 줄바꿈(br)은 text 안의 \n
type PostingRichTextRun = {
  text: string
  isBold?: boolean
  isItalic?: boolean
}

type PostingContentBlock =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; runs: PostingRichTextRun[] }
  | { type: 'list'; items: PostingRichTextRun[][] }

type PostingQuestionBase = {
  id: string
  title: string
  // null은 운영진이 설명을 쓰지 않은 문항
  description: string | null
  isRequired: boolean
}

// 활동 경험 문항은 서버 TABLE
const ACTIVITY_QUESTION_COLUMNS = ['name', 'period', 'role', 'achievement'] as const

type ActivityQuestionColumn = (typeof ACTIVITY_QUESTION_COLUMNS)[number]

// 서버에 저장되는 열 이름이라 문구 변경 금지
const ACTIVITY_QUESTION_COLUMN_TITLE = {
  name: '활동명',
  period: '활동 기간',
  role: '역할',
  achievement: '주요 성과',
} satisfies Record<ActivityQuestionColumn, string>

// 파일 문항 허용 형식의 서버 값
const POSTING_FILE_TYPE_SERVER_VALUE = {
  pdf: 'PDF',
  image: 'IMAGE',
  ppt: 'PPT',
  mp4: 'MP4',
} satisfies Record<PostingFileType, FileType>

// ZIP은 화면에서 고를 수 없는 형식이라 변환 때 제외
const POSTING_FILE_TYPE_BY_SERVER_VALUE = {
  PDF: 'pdf',
  IMAGE: 'image',
  PPT: 'ppt',
  MP4: 'mp4',
  ZIP: null,
} satisfies Record<FileType, PostingFileType | null>

// TODO: 지원서 API 명세 확정 후 문항 유형별 필드를 서버 응답 기준으로 교체, 지금은 운영진 공고 작성 문항 기준
type PostingQuestion =
  | (PostingQuestionBase & { type: 'text'; maxLength: number })
  | (PostingQuestionBase & {
      type: 'activity'
      activityFields: PostingQuestionActivityField[]
      maxActivityCount: number
    })
  | (PostingQuestionBase & {
      type: 'file'
      acceptsFile: boolean
      acceptsLink: boolean
      fileTypes: PostingFileType[]
    })
  // 운영진이 면접 단계에서 연 30분 칸 시작 시각('YYYY-MM-DDTHH:mm')
  | (PostingQuestionBase & {
      type: 'availability'
      // 면접 칸 시작 시각('YYYY-MM-DDTHH:mm'), 칸 길이는 interviewMinutes
      interviewSlots: string[]
      interviewMinutes: number
    })

type PostingPosition = {
  id: string
  name: string
  // null은 아직 지원하지 않은 포지션
  appliedAt: string | null
  questions: PostingQuestion[]
}

// 포지션 없는 모집(학생회 등)은 포지션 선택 없이 바로 지원
type PostingApplication =
  | { type: 'byPosition'; positions: PostingPosition[] }
  | { type: 'direct'; appliedAt: string | null }

type PostingQuestionPreview = {
  id: string
  title: string
}

type PostingPositionPreview = {
  id: string
  name: string
  questions: PostingQuestionPreview[]
}

type OrganizationOngoingPosting = {
  postingId: string
  title: string
  recruitmentStartsAt: string | null
  recruitmentEndsAt: string | null
}

type PostingOrganization = {
  name: string
  logoUrl: string | null
  type: OrganizationType
  tagline: string | null
  fields: OrganizationField[]
  keywords: string[]
  links: string[]
  ongoingPostings: OrganizationOngoingPosting[]
}

// 날짜는 한국 날짜(YYYY-MM-DD), null은 미입력
type PostingDetail = {
  id: string
  title: string
  organization: PostingOrganization
  hasInterview: boolean
  interviewPeriod: { startDate: string; endDate: string } | null
  eligibility: string | null
  activityArea: string | null
  membershipFee: string | null
  recruitmentStartsAt: string | null
  recruitmentEndsAt: string | null
  documentResultDate: string | null
  finalResultDate: string | null
  coverImageUrl: string | null
  content: PostingContentBlock[]
  // 빈 배열은 포지션 없는 모집
  positions: PostingPositionPreview[]
  questions: PostingQuestionPreview[]
}

type PostingRecruitmentPhase =
  | { status: 'upcoming'; daysLeft: number }
  | { status: 'open'; daysLeft: number }
  | { status: 'closed' }

type PostingListItem = {
  id: string
  href: Route
  title: string
  organizationType: string
  organizationName: string
  phase: PostingRecruitmentPhase
  tags: string[]
  thumbnailSrc?: string
}

// 게시된 공고 수정에서 이미 지난 모집 시작·마감, 서버가 변경을 거절해 잠그고 빈 값 전송
type RecruitTimeLock = {
  isStartLocked: boolean
  isEndLocked: boolean
}

export {
  ACTIVITY_QUESTION_COLUMN_TITLE,
  ACTIVITY_QUESTION_COLUMNS,
  INTERVIEW_SLOT_MINUTES,
  POSTING_ACTIVITY_FIELD_LABEL,
  POSTING_ACTIVITY_FIELDS,
  POSTING_ACTIVITY_TYPE_LABEL,
  POSTING_ACTIVITY_TYPES,
  POSTING_FILE_TYPE_BY_SERVER_VALUE,
  POSTING_FILE_TYPE_SERVER_VALUE,
  POSTING_SCOPE_LABEL,
  POSTING_SCOPES,
  POSTING_SORT_LABEL,
  POSTING_SORTS,
}
export type {
  ActivityQuestionColumn,
  OrganizationOngoingPosting,
  PostingActivityField,
  PostingActivityType,
  PostingApplication,
  PostingContentBlock,
  PostingDetail,
  PostingFileType,
  PostingFilterValues,
  PostingListItem,
  PostingListQuery,
  PostingOrganization,
  PostingPosition,
  PostingPositionPreview,
  PostingQuestion,
  PostingQuestionActivityField,
  PostingQuestionPreview,
  PostingRecruitmentPhase,
  PostingRichTextRun,
  PostingScope,
  PostingSort,
  RecruitTimeLock,
}
