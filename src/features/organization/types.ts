import type { ActivityCategory } from '@/features/organization/schemas/organizationProfileSchema'
import type { OrganizationField, OrganizationScope, OrganizationType } from '@/gql/graphql'
import type { FileRejection } from '@/utils/file'

const ORGANIZATION_TYPE_LABEL = {
  CLUB: '동아리',
  ACADEMIC: '학회',
  STUDENT_COUNCIL: '학생회',
} satisfies Record<OrganizationType, string>

const ORGANIZATION_SCOPE_LABEL = {
  CAMPUS: '교내',
  UNION: '연합',
} satisfies Record<OrganizationScope, string>

const ACTIVITY_CATEGORY_BY_FIELD = {
  ACADEMIC_STUDY: '학술 · 스터디',
  IT_DEV: 'IT · 개발',
  DESIGN_MEDIA: '디자인 · 미디어',
  PERFORMANCE_MUSIC: '공연 · 음악',
  SPORTS: '체육 · 스포츠',
  CULTURE_HOBBY: '문화 · 취미',
  VOLUNTEER: '봉사 · 사회참여',
  LANGUAGE_GLOBAL: '어학 · 국제교류',
  STARTUP_BUSINESS: '창업 · 비즈니스',
  RELIGION: '종교',
  ETC: '기타',
} satisfies Record<OrganizationField, ActivityCategory>

type MemberRole = 'owner' | 'member'

type OrganizationMember = {
  id: string
  name: string
  role: MemberRole
  team: string
  joinedAt: string
  isMe: boolean
}

// TODO: MVP 범위 밖, 이용권은 추후 서버 응답 기준으로 교체
type OrganizationPlan =
  | { status: 'trial'; remainingDays: number }
  | { status: 'trialEnded' }
  | { status: 'package'; name: string }

// 고르는 즉시 올려 상태별로 첨부 줄을 그림, id로 늦게 끝난 이전 업로드 결과를 무시
type OrganizationProofFile =
  | { id: string; file: File; status: 'rejected'; rejection: FileRejection }
  | { id: string; file: File; status: 'uploading'; progressPercent: number }
  | { id: string; file: File; status: 'failed' }
  | { id: string; file: File; status: 'uploaded'; fileKey: string }
  // 반려 후 재등록에서 이전에 올려 둔 파일, 이름은 주소에서 읽음, 키는 주소로만 저장된 예전 데이터면 null
  | { id: string; status: 'saved'; name: string; fileKey: string | null }

// 새 단체 등록 입력값, 고르기 전·인증 전은 null
type OrganizationRegisterValues = {
  name: string
  // 중복 확인을 통과한 이름, 이름을 고치면 현재 이름과 달라 다시 확인
  checkedName: string | null
  type: OrganizationType | null
  scope: OrganizationScope | null
  email: string
  emailCode: string
  verifiedEmail: string | null
  proofLink: string
  proofFile: OrganizationProofFile | null
}

// 메일을 고치거나 다시 인증해야 하는 서버 거절, 발송·심사 요청 모두에서 옴
type OrganizationEmailError = 'INVALID' | 'ALREADY_USED' | 'NOT_VERIFIED'

export { ACTIVITY_CATEGORY_BY_FIELD, ORGANIZATION_SCOPE_LABEL, ORGANIZATION_TYPE_LABEL }
export type {
  MemberRole,
  OrganizationEmailError,
  OrganizationMember,
  OrganizationPlan,
  OrganizationProofFile,
  OrganizationRegisterValues,
}
