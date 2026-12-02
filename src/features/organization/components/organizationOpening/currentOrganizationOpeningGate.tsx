import { getSavedOrganizationId } from '@/features/organization/server/currentOrganizationCookie'
import { OrganizationOpeningGate } from './organizationOpeningGate'
import type { ReactNode } from 'react'

type CurrentOrganizationOpeningGateProps = {
  loadingFallback: ReactNode
  children: ReactNode
}

// 쿠키는 요청 시점 값이라 호출부에서 Suspense로 감싸야 함(cacheComponents)
async function CurrentOrganizationOpeningGate({
  loadingFallback,
  children,
}: CurrentOrganizationOpeningGateProps) {
  const savedOrganizationId = await getSavedOrganizationId()
  return (
    <OrganizationOpeningGate
      savedOrganizationId={savedOrganizationId}
      loadingFallback={loadingFallback}
    >
      {children}
    </OrganizationOpeningGate>
  )
}

export { CurrentOrganizationOpeningGate }
