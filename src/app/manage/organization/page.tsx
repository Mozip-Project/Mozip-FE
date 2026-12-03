import { Suspense } from 'react'
import { CurrentOrganizationProfile } from '@/features/organization/components/organizationProfile/currentOrganizationProfile'
import { OrganizationProfileSkeleton } from '@/features/organization/components/organizationProfile/organizationProfileSkeleton'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: '단체 프로필' }

export default function OrganizationPage() {
  return (
    <Suspense fallback={<OrganizationProfileSkeleton />}>
      <CurrentOrganizationProfile />
    </Suspense>
  )
}
