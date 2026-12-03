import { PageHeader } from '@/components/ui/PageHeader/pageHeader'
import { NotificationSettings } from '@/features/account/components/notificationSettings/notificationSettings'
import { MY_PAGE_PATHS } from '@/features/account/routes'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: '알림 설정' }

export default function NotificationSettingsPage() {
  return (
    <div className="flex flex-col gap-gap-xl">
      <PageHeader title="알림 설정" />
      <NotificationSettings homeHref={MY_PAGE_PATHS.applicant.home} />
    </div>
  )
}
