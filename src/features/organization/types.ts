import type { OrganizationScope, OrganizationType } from '@/gql/graphql'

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

// 새 단체 등록 입력값, 유형·범위는 고르기 전 null
type OrganizationRegisterValues = {
  name: string
  type: OrganizationType | null
  scope: OrganizationScope | null
}

export type { MemberRole, OrganizationMember, OrganizationPlan, OrganizationRegisterValues }
