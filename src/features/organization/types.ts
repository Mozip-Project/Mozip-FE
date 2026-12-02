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

// 고르는 즉시 올려 상태별로 첨부 줄을 그림, id로 늦게 끝난 이전 업로드 결과를 무시
type OrganizationProofFile =
  | { id: string; file: File; status: 'rejected'; rejection: FileRejection }
  | { id: string; file: File; status: 'uploading'; progressPercent: number }
  | { id: string; file: File; status: 'failed' }
  | { id: string; file: File; status: 'uploaded'; fileUrl: string }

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

export type {
  MemberRole,
  OrganizationEmailError,
  OrganizationMember,
  OrganizationPlan,
  OrganizationProofFile,
  OrganizationRegisterValues,
}
