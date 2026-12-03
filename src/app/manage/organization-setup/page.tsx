import { Suspense } from 'react'
import { CurrentOrganizationProfileSetup } from '@/features/organization/components/organizationProfileSetup/currentOrganizationProfileSetup'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: '단체 프로필 설정' }

export default function OrganizationSetupPage() {
  return (
    <main className="mx-auto w-full max-w-form">
      <Suspense fallback={<div aria-busy className="min-h-60" />}>
        <CurrentOrganizationProfileSetup />
      </Suspense>
    </main>
  )
}
