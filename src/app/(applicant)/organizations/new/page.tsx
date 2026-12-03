import { OrganizationRegister } from '@/features/organization/components/organizationRegister/organizationRegister'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: '단체 등록' }

export default function OrganizationNewPage() {
  return (
    <main className="mx-auto w-full max-w-form">
      <OrganizationRegister />
    </main>
  )
}
