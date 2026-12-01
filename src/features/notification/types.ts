import type { Route } from 'next'

type NotificationAudience = 'organizer' | 'applicant'

type NotificationEntry = {
  id: string
  href: Route | null
  isRead: boolean
  source: string | null
  title: string
  meta: string
}

type NotificationUnreadCounts = Record<NotificationAudience, number>

export type { NotificationAudience, NotificationEntry, NotificationUnreadCounts }
