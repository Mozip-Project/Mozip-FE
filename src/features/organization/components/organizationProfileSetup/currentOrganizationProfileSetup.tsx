import { getSavedOrganizationId } from '@/features/organization/server/currentOrganizationCookie'
import { OrganizationProfileSetupContent } from './organizationProfileSetupContent'

// 쿠키는 요청 시점 값이라 호출부에서 Suspense로 감싸야 함(cacheComponents)
async function CurrentOrganizationProfileSetup() {
  const savedOrganizationId = await getSavedOrganizationId()
  return <OrganizationProfileSetupContent savedOrganizationId={savedOrganizationId} />
}

export { CurrentOrganizationProfileSetup }
