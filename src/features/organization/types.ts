import type { ActivityCategory } from '@/features/organization/schemas/organizationProfileSchema'
import type { OrganizationField, OrganizationType } from '@/gql/graphql'

const ORGANIZATION_TYPE_LABEL = {
  CLUB: '동아리',
  ACADEMIC: '학회',
  STUDENT_COUNCIL: '학생회',
} satisfies Record<OrganizationType, string>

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

// TODO: 이용권 API 명세 확정 후 서버 응답 기준으로 교체
type OrganizationPlan =
  | { status: 'trial'; remainingDays: number }
  | { status: 'trialEnded' }
  | { status: 'package'; name: string }

export { ACTIVITY_CATEGORY_BY_FIELD, ORGANIZATION_TYPE_LABEL }
export type { MemberRole, OrganizationMember, OrganizationPlan }
