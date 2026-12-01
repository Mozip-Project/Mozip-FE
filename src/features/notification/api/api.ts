import type { NotificationUnreadCounts } from '@/features/notification/types'
import {
  MarkNotificationsReadDocument,
  NotificationsDocument,
  NotificationUnreadCountsDocument,
  type Role,
} from '@/gql/graphql'
import { requestGraphQL } from '@/lib/graphqlClient'

const NOTIFICATION_PAGE_SIZE = 20

// role 생략 시 지원자, 운영진 전체 조회
async function getNotifications(role: Role | undefined, page: number) {
  const data = await requestGraphQL(NotificationsDocument, {
    role,
    page,
    size: NOTIFICATION_PAGE_SIZE,
  })
  return data.notifications
}

// 알림이 없는 탭은 0
async function getNotificationUnreadCounts(): Promise<NotificationUnreadCounts> {
  const data = await requestGraphQL(NotificationUnreadCountsDocument)
  return {
    organizer: data.organizer[0]?.unreadCount ?? 0,
    applicant: data.applicant[0]?.unreadCount ?? 0,
  }
}

async function markNotificationsRead(ids: string[]) {
  const data = await requestGraphQL(MarkNotificationsReadDocument, { ids })
  return data.markNotificationsRead
}

export {
  getNotifications,
  getNotificationUnreadCounts,
  markNotificationsRead,
  NOTIFICATION_PAGE_SIZE,
}
