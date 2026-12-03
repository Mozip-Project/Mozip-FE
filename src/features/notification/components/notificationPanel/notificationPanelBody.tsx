import Link from 'next/link'
import { useState } from 'react'
import BellIcon from '@/assets/icons/bell.svg'
import { Chip } from '@/components/ui/Chip/chip'
import { PopoverClose } from '@/components/ui/Popover/popover'
import { useNotificationPanel } from '@/features/notification/hooks/useNotificationPanel'
import type { NotificationAudience, NotificationUnreadCounts } from '@/features/notification/types'
import type { Role } from '@/gql/graphql'
import { useInViewTrigger } from '@/hooks/useInViewTrigger'
import { cn } from '@/lib/utils'
import { NotificationItem } from './notificationItem'
import { NotificationPanelError } from './notificationPanelError'
import { NotificationPanelSkeleton } from './notificationPanelSkeleton'

const LOAD_MORE_SKELETON_ROW_COUNT = 2
// 새 탭을 받는 동안 남아 있는 이전 탭 목록, 누르지 못하게 막음
const SWITCHING_CLASS_NAME = 'pointer-events-none opacity-50'

const NOTIFICATION_FILTERS = [
  { value: 'all', label: '전체', role: undefined },
  { value: 'organizer', label: '운영진', role: 'OPERATOR' },
  { value: 'applicant', label: '지원자', role: 'APPLICANT' },
] as const satisfies readonly {
  value: NotificationAudience | 'all'
  label: string
  role: Role | undefined
}[]

type NotificationFilter = (typeof NOTIFICATION_FILTERS)[number]['value']

function getUnreadCount(filter: NotificationFilter, counts: NotificationUnreadCounts) {
  return filter === 'all' ? counts.organizer + counts.applicant : counts[filter]
}

// 패널이 열릴 때만 마운트되어 열 때마다 조회
function NotificationPanelBody() {
  const [filter, setFilter] = useState<NotificationFilter>('all')
  const selectedRole = NOTIFICATION_FILTERS.find(({ value }) => value === filter)?.role
  const {
    notifications,
    unreadCounts,
    isLoading,
    hasLoadError,
    canLoadMore,
    isLoadingMore,
    isSwitchingFilter,
    loadMore,
    retryLoad,
    markAsRead,
  } = useNotificationPanel(selectedRole)
  const loadMoreTriggerRef = useInViewTrigger<HTMLDivElement>(loadMore, canLoadMore)

  return (
    <>
      <div
        role="group"
        aria-label="알림 필터"
        className="flex shrink-0 gap-gap-xs border-b border-neutral-subtle px-padding-l py-padding-s"
      >
        {NOTIFICATION_FILTERS.map(({ value, label }) => (
          <Chip key={value} pressed={filter === value} onPressedChange={() => setFilter(value)}>
            {label} {unreadCounts && getUnreadCount(value, unreadCounts)}
          </Chip>
        ))}
      </div>

      {isLoading && <NotificationPanelSkeleton />}

      {hasLoadError && <NotificationPanelError onRetry={retryLoad} />}

      {notifications?.length === 0 && (
        <div
          aria-busy={isSwitchingFilter}
          className={cn(
            'flex min-h-0 flex-1 flex-col items-center justify-center gap-gap-m pb-15',
            isSwitchingFilter && SWITCHING_CLASS_NAME,
          )}
        >
          <div
            aria-hidden
            className="flex size-14 shrink-0 items-center justify-center rounded-full bg-neutral-weak text-neutral-faint"
          >
            <BellIcon className="size-6" />
          </div>
          <div className="flex flex-col items-center gap-gap-xxs text-center">
            <p className="text-body2 font-semibold text-neutral-muted">아직 받은 알림이 없어요</p>
            <p className="text-label2 font-normal text-neutral-subtle">
              새로운 알림이 도착하면 알려드릴게요
            </p>
          </div>
        </div>
      )}

      {notifications && notifications.length > 0 && (
        // 탭마다 새로 그려 캐시된 탭으로 바꿔도 맨 위부터 표시
        <div
          key={filter}
          aria-busy={isSwitchingFilter}
          className={cn(
            'min-h-0 flex-1 [scrollbar-width:none] overflow-y-auto [&::-webkit-scrollbar]:hidden',
            isSwitchingFilter && SWITCHING_CLASS_NAME,
          )}
        >
          <ul aria-label="알림 목록" className="divide-y divide-neutral-subtle">
            {notifications.map((notification) => {
              const { id, href, isRead, source, title, meta } = notification
              const item = (
                <NotificationItem isRead={isRead} source={source} title={title} meta={meta} />
              )

              return (
                <li key={id}>
                  {href ? (
                    <PopoverClose asChild>
                      <Link
                        href={href}
                        onClick={() => markAsRead(notification)}
                        className="block outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring focus-visible:outline-solid"
                      >
                        {item}
                      </Link>
                    </PopoverClose>
                  ) : (
                    item
                  )}
                </li>
              )
            })}
          </ul>
          {canLoadMore && <div ref={loadMoreTriggerRef} aria-hidden className="h-px" />}
          {isLoadingMore && (
            <div className="border-t border-neutral-subtle">
              <NotificationPanelSkeleton
                rowCount={LOAD_MORE_SKELETON_ROW_COUNT}
                label="알림을 더 불러오는 중"
              />
            </div>
          )}
        </div>
      )}
    </>
  )
}

export { NotificationPanelBody }
