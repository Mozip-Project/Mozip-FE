'use client'

import { ErrorState } from '@/components/ui/ErrorState/errorState'
import { useMyOrganizationReviewsQuery } from '@/features/organization/api/queries'
import { findRejectedOrganization } from '@/features/organization/utils/organizationReview'
import { OrganizationRegisterForm } from './organizationRegisterForm'

// 폼 기본값을 정하려고 반려 단체 여부를 먼저 확인
function OrganizationRegister() {
  const { data: memberships, isError, refetch } = useMyOrganizationReviewsQuery()

  // 이미 폼을 보여 준 뒤 다시 조회가 실패해도 입력 중인 폼을 유지
  if (!memberships) {
    if (isError) {
      return <ErrorState kind="temporary" onRetry={() => void refetch()} />
    }
    // TODO: 불러오는 중 화면 디자인 확인 필요
    return <div aria-busy className="min-h-60" />
  }

  const rejectedOrganization = findRejectedOrganization(memberships)
  return (
    <OrganizationRegisterForm
      key={rejectedOrganization?.id ?? 'new'}
      rejectedOrganization={rejectedOrganization}
    />
  )
}

export { OrganizationRegister }
