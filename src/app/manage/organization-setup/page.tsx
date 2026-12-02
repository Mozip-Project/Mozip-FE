import { Suspense } from 'react'
import { CurrentOrganizationProfileSetup } from '@/features/organization/components/organizationProfileSetup/currentOrganizationProfileSetup'

export default function OrganizationSetupPage() {
  return (
    <main className="mx-auto w-full max-w-form">
      <Suspense fallback={<div aria-busy className="min-h-60" />}>
        <CurrentOrganizationProfileSetup />
      </Suspense>
    </main>
  )
}
