import {
  ORGANIZATION_SCOPE_LABEL,
  ORGANIZATION_TYPE_LABEL,
} from '@/features/organization/utils/organizationProfile'
import type { MyOrganizationReviewsQuery } from '@/gql/graphql'

type ReviewMembership = MyOrganizationReviewsQuery['me']['memberships'][number]
type ReviewOrganization = ReviewMembership['organization']

type ReviewSummaryRow = {
  label: string
  value: string
  isPositive?: boolean
}

// 내가 대표자로 등록해 심사를 기다리는 단체, 여러 개면 가장 최근에 만든 단체
function findPendingOrganization(memberships: readonly ReviewMembership[]) {
  const pendingOrganizations = memberships
    .filter(
      ({ role, organization }) =>
        role === 'REPRESENTATIVE' && organization.reviewStatus === 'PENDING',
    )
    .map(({ organization }) => organization)
  return pendingOrganizations.reduce<ReviewOrganization | null>(
    (latest, organization) =>
      latest === null || Date.parse(organization.createdAt) > Date.parse(latest.createdAt)
        ? organization
        : latest,
    null,
  )
}

// 연합은 학교가 없어 학교 줄을 빼고, 단체 메일은 서버에 저장될 때만 보여 줌
// TODO: createOrganization에 email이 없어 지금은 단체 메일 줄이 나오지 않음, 백엔드 확인 필요
// TODO: 심사 중 상태 색(Figma Positive, 컴포넌트 설명상 대기는 Subtle) 디자이너 확인 필요
function toReviewSummaryRows(organization: ReviewOrganization): ReviewSummaryRow[] {
  const { name, type, scope, school, email } = organization
  const rows: ReviewSummaryRow[] = [
    {
      label: '단체',
      value: `${name} · ${ORGANIZATION_TYPE_LABEL[type]} · ${ORGANIZATION_SCOPE_LABEL[scope]}`,
    },
  ]
  if (scope === 'CAMPUS' && school) {
    rows.push({ label: '학교', value: school.name })
  }
  if (email) {
    rows.push({ label: '단체 메일', value: `${email} (인증 완료)` })
  }
  rows.push({ label: '상태', value: '관리자 심사 중', isPositive: true })
  return rows
}

export { findPendingOrganization, toReviewSummaryRows }
export type { ReviewSummaryRow }
