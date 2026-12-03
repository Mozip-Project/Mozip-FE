import { OrganizationPending } from '@/features/organization/components/organizationPending/organizationPending'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: '단체 인증' }

// 새로고침·재방문에도 서버의 심사 상태로 보여 주도록 등록 폼과 다른 경로
export default function OrganizationPendingPage() {
  return (
    <main>
      <OrganizationPending />
    </main>
  )
}
