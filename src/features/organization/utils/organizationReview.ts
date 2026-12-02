import { ORGANIZATION_START_PATH } from '@/features/organization/routes'
import { ORGANIZATION_SCOPE_LABEL, ORGANIZATION_TYPE_LABEL } from '@/features/organization/types'
import type { MyOrganizationReviewsQuery, ReviewStatus } from '@/gql/graphql'
import type { Route } from 'next'

type ReviewMembership = MyOrganizationReviewsQuery['me']['memberships'][number]
type ReviewOrganization = ReviewMembership['organization']

const ORGANIZER_HOME_PATH = '/manage' satisfies Route

type ReviewSummaryRow = {
  label: string
  value: string
  // 상태 줄만 색으로 강조, 문구로도 상태를 알 수 있음
  tone?: 'positive' | 'critical'
}

// 내가 대표자로 등록한 단체 중 그 심사 상태의 단체, 여러 개면 가장 최근에 만든 단체
function findLatestRepresentativeOrganization(
  memberships: readonly ReviewMembership[],
  reviewStatus: ReviewStatus,
) {
  const organizations = memberships
    .filter(
      ({ role, organization }) =>
        role === 'REPRESENTATIVE' && organization.reviewStatus === reviewStatus,
    )
    .map(({ organization }) => organization)
  return organizations.reduce<ReviewOrganization | null>(
    (latest, organization) =>
      latest === null || Date.parse(organization.createdAt) > Date.parse(latest.createdAt)
        ? organization
        : latest,
    null,
  )
}

// 심사를 기다리는 단체
function findPendingOrganization(memberships: readonly ReviewMembership[]) {
  return findLatestRepresentativeOrganization(memberships, 'PENDING')
}

// 고쳐서 다시 신청할 반려 단체
function findRejectedOrganization(memberships: readonly ReviewMembership[]) {
  return findLatestRepresentativeOrganization(memberships, 'REJECTED')
}

// 심사 중·반려 단체가 없을 때 갈 곳, 승인돼 있으면 운영진 화면, 아니면 운영진 시작
function getNoPendingOrganizationPath(memberships: readonly ReviewMembership[]) {
  const hasApprovedOrganization = memberships.some(
    ({ organization }) => organization.reviewStatus === 'APPROVED',
  )
  return hasApprovedOrganization ? ORGANIZER_HOME_PATH : ORGANIZATION_START_PATH
}

// 연합은 학교가 없어 학교 줄을 빼고, 단체 메일은 서버에 저장될 때만 보여 줌
// 반려면 상태 아래에 사유 줄을 더함, 사유가 비어 있으면 뺌
// TODO: 심사 중 상태 색(Figma Positive, 컴포넌트 설명상 대기는 Subtle) 디자이너 확인 필요
// TODO: 반려 화면은 Figma가 없어 심사 대기 화면에서 제목·상태만 바꿈, 디자이너 확인 필요
function toReviewSummaryRows(organization: ReviewOrganization): ReviewSummaryRow[] {
  const { name, type, scope, school, email, reviewStatus, rejectReason } = organization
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
  if (reviewStatus === 'REJECTED') {
    rows.push({ label: '상태', value: '반려', tone: 'critical' })
    if (rejectReason) {
      rows.push({ label: '사유', value: rejectReason })
    }
    return rows
  }
  rows.push({ label: '상태', value: '관리자 심사 중', tone: 'positive' })
  return rows
}

export {
  findPendingOrganization,
  findRejectedOrganization,
  getNoPendingOrganizationPath,
  toReviewSummaryRows,
}
export type { ReviewOrganization, ReviewSummaryRow }
