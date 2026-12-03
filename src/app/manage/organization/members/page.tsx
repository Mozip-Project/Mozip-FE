import { Suspense } from 'react'
import { CurrentOrganizationMembers } from '@/features/organization/components/organizationMembers/currentOrganizationMembers'
import { MemberTableSkeleton } from '@/features/organization/components/organizationMembers/memberTable'
import { OrganizationMembersHeader } from '@/features/organization/components/organizationMembers/organizationMembersHeader'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: '운영진' }

export default function OrganizationMembersPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-gap-xl">
          <OrganizationMembersHeader />
          <MemberTableSkeleton />
        </div>
      }
    >
      <CurrentOrganizationMembers />
    </Suspense>
  )
}
