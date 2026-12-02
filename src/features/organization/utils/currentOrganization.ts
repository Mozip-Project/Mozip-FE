import { ORGANIZATION_PENDING_PATH, ORGANIZATION_START_PATH } from '@/features/organization/routes'
import type { MeQuery } from '@/gql/graphql'

type Memberships = MeQuery['me']['memberships']

// 운영진 화면은 승인된 단체로만 씀, 심사 중·반려 단체는 현재 단체 후보에서 제외
function getApprovedMemberships(memberships: Memberships) {
  return memberships.filter(({ organization }) => organization.reviewStatus === 'APPROVED')
}

// 저장 단체 → 첫 번째 승인 단체 순, 승인 단체가 아닌 저장 단체 ID는 무시
function resolveCurrentOrganizationId(
  savedOrganizationId: string | undefined,
  { memberships }: Pick<MeQuery['me'], 'memberships'>,
) {
  const approvedOrganizationIds = getApprovedMemberships(memberships).map(
    ({ organization }) => organization.id,
  )

  if (savedOrganizationId && approvedOrganizationIds.includes(savedOrganizationId)) {
    return savedOrganizationId
  }
  return approvedOrganizationIds[0] ?? null
}

// 팀별로 같은 단체가 memberships에 여러 번 올 수 있어 단체 ID 기준으로 한 번만 표시
function toUniqueOrganizations(memberships: Memberships) {
  const organizations = new Map(
    getApprovedMemberships(memberships).map(
      ({ organization }) => [organization.id, organization] as const,
    ),
  )
  return [...organizations.values()]
}

// 승인 단체가 없을 때 갈 곳, 심사 중이거나 반려된 단체가 있으면 심사 결과 화면, 없으면 운영진 시작
function getNoApprovedOrganizationPath(memberships: Memberships) {
  const hasReviewedOrganization = memberships.some(
    ({ organization }) =>
      organization.reviewStatus === 'PENDING' || organization.reviewStatus === 'REJECTED',
  )
  return hasReviewedOrganization ? ORGANIZATION_PENDING_PATH : ORGANIZATION_START_PATH
}

export { getNoApprovedOrganizationPath, resolveCurrentOrganizationId, toUniqueOrganizations }
