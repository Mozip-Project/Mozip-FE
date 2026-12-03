import { Suspense } from 'react'
import { LoadingState } from '@/components/ui/LoadingState/loadingState'
import { CurrentOrganizationProfileSetup } from '@/features/organization/components/organizationProfileSetup/currentOrganizationProfileSetup'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: '단체 프로필 설정' }

export default function OrganizationSetupPage() {
  return (
    <main className="mx-auto w-full max-w-form">
      <Suspense fallback={<LoadingState />}>
        <CurrentOrganizationProfileSetup />
      </Suspense>
    </main>
  )
}
