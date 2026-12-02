'use client'

import { useApprovalNoticeSeenAtQuery } from '@/features/organization/api/queries'
import { useCurrentOrganization } from '@/features/organization/hooks/useCurrentOrganization'
import { OrganizationOpening } from './organizationOpening'
import type { ReactNode } from 'react'

type OrganizationOpeningGateProps = {
  savedOrganizationId: string | undefined
  loadingFallback: ReactNode
  children: ReactNode
}

// 운영진 홈에서 현재 단체의 개설 완료 안내를 아직 안 봤으면 안내를 먼저 보여 줌
function OrganizationOpeningGate({
  savedOrganizationId,
  loadingFallback,
  children,
}: OrganizationOpeningGateProps) {
  const { currentOrganizationId } = useCurrentOrganization(savedOrganizationId)
  const seenAtQuery = useApprovalNoticeSeenAtQuery(currentOrganizationId)

  // 기록을 확인하지 못하면 운영진 홈을 막지 않음
  if (seenAtQuery.isError) {
    return children
  }
  // 승인 단체가 없으면 헤더(OrganizationSwitcher)가 다른 화면으로 이동
  if (!currentOrganizationId || seenAtQuery.data === undefined) {
    return loadingFallback
  }
  if (seenAtQuery.data === null) {
    return <OrganizationOpening organizationId={currentOrganizationId} />
  }
  return children
}

export { OrganizationOpeningGate }
