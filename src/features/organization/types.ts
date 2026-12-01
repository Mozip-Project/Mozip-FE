import type { OrganizationScope, OrganizationType } from '@/gql/graphql'
import type { FileRejection } from '@/utils/file'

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

// 형식·용량이 맞지 않는 파일도 오류 줄로 보여 주려고 함께 보관
type OrganizationProofFile = {
  file: File
  rejection: FileRejection | null
}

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

export type {
  MemberRole,
  OrganizationMember,
  OrganizationPlan,
  OrganizationProofFile,
  OrganizationRegisterValues,
}
