import {
  useMarkNotificationsReadMutation,
  useNotificationsInfiniteQuery,
  useNotificationUnreadCountsQuery,
} from '@/features/notification/api/queries'
import type { NotificationEntry } from '@/features/notification/types'
import type { Role } from '@/gql/graphql'

function useNotificationPanel(role: Role | undefined) {
  const {
    data: notifications,
    isError,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
    isPlaceholderData,
    isFetchNextPageError,
    fetchNextPage,
    refetch,
  } = useNotificationsInfiniteQuery(role)
  const { data: unreadCounts } = useNotificationUnreadCountsQuery()
  const { mutate: markNotificationsRead } = useMarkNotificationsReadMutation()

  // 다시 조회에 실패해도 이전 목록은 유지되므로 목록이 없을 때만 오류 표시
  const isLoading = notifications === undefined && !isError
  const hasLoadError = notifications === undefined && isError
  // 다음 페이지가 실패하거나 재조회 중에는 요청 중단, 다시 열거나 다시 조회가 성공하면 재개
  const canLoadMore =
    notifications !== undefined && hasNextPage && !isFetching && !isFetchNextPageError

  function loadMore() {
    if (canLoadMore) {
      void fetchNextPage()
    }
  }

  function retryLoad() {
    void refetch()
  }

  function markAsRead({ id, isRead }: NotificationEntry) {
    if (!isRead) {
      markNotificationsRead([id])
    }
  }

  return {
    notifications,
    unreadCounts,
    isLoading,
    hasLoadError,
    canLoadMore,
    isLoadingMore: isFetchingNextPage,
    // 이전 탭 목록을 보여 주며 새 탭을 받는 중
    isSwitchingFilter: isPlaceholderData,
    loadMore,
    retryLoad,
    markAsRead,
  }
}

export { useNotificationPanel }
