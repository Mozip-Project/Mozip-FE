import { OrganizationStart } from '@/features/organization/components/organizationStart/organizationStart'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: '운영진 시작' }

// 소속 단체가 없어도 들어와야 해서 운영진 영역 밖, 지원자 영역에 둠
export default function OrganizationStartPage() {
  return (
    <main>
      <OrganizationStart />
    </main>
  )
}
