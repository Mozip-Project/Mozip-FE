'use client'

import { ErrorState } from '@/components/ui/ErrorState/errorState'
import { LoadingState } from '@/components/ui/LoadingState/loadingState'
import { useOrganizationQuery } from '@/features/organization/api/queries'
import { useCurrentOrganization } from '@/features/organization/hooks/useCurrentOrganization'
import { OrganizationProfileSetupForm } from './organizationProfileSetupForm'

type OrganizationProfileSetupContentProps = {
  savedOrganizationId: string | undefined
}

function OrganizationProfileSetupContent({
  savedOrganizationId,
}: OrganizationProfileSetupContentProps) {
  const { meQuery, currentOrganizationId } = useCurrentOrganization(savedOrganizationId)
  const organizationQuery = useOrganizationQuery(currentOrganizationId)
  const organization = organizationQuery.data
  // 소속 단체가 없으면 헤더(OrganizationSwitcher)가 다른 화면으로 이동
  const hasNoOrganization = meQuery.isSuccess && currentOrganizationId === null

  // 다시 불러오기가 실패해도 이미 받은 데이터가 있으면 입력 중인 폼 유지
  if (organization) {
    return <OrganizationProfileSetupForm key={organization.id} organization={organization} />
  }
  if (meQuery.isError || organizationQuery.isError) {
    return <ErrorState kind="temporary" homeHref="/manage" />
  }
  if (hasNoOrganization) {
    return null
  }
  return <LoadingState />
}

export { OrganizationProfileSetupContent }
