import { QueryClient, QueryClientProvider, type InfiniteData } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { notificationKeys } from '@/features/notification/api/keys'
import {
  notificationHandlers,
  resetNotificationItems,
} from '@/features/notification/mocks/notificationHandlers'
import type { NotificationPage } from '@/features/notification/utils/notificationPage'
import type { NotificationsQuery, NotificationsQueryVariables } from '@/gql/graphql'
import { graphqlApi } from '@/mocks/graphqlApi'
import { server } from '@/mocks/server'
import { useNotificationPanel } from './useNotificationPanel'
import type { ReactNode } from 'react'

type NotificationListData = InfiniteData<NotificationPage, number>

const ALL_TAB_KEY = notificationKeys.list(undefined)

function createTestQueryClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } })
}

// 패널을 다시 열면 hook이 같은 queryClient로 다시 마운트됨
function renderNotificationPanelHook(queryClient = createTestQueryClient()) {
  function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  }

  const { result, unmount } = renderHook(() => useNotificationPanel(undefined), {
    wrapper: Wrapper,
  })
  return { result, unmount, queryClient }
}

function failNotificationsQuery() {
  server.use(
    graphqlApi.query('Notifications', () =>
      HttpResponse.json({
        errors: [{ message: '서버 오류', extensions: { code: 'COMMON_500' } }],
        data: null,
      }),
    ),
  )
}

// 첫 페이지는 기본 handler로 처리하고 다음 페이지부터 실패
function failNextPages() {
  server.use(
    graphqlApi.query<NotificationsQuery, NotificationsQueryVariables>(
      'Notifications',
      ({ variables }) => {
        if (!variables.page) {
          return undefined
        }
        return HttpResponse.json({
          errors: [{ message: '서버 오류', extensions: { code: 'COMMON_500' } }],
          data: null,
        })
      },
    ),
  )
}

// 다음 조회 한 번만 release 전까지 응답을 미루고, 그 뒤 조회는 기본 handler로 처리
function delayNextNotificationsResponse(stalePage: NotificationPage) {
  let releaseResponse = () => {}
  const released = new Promise<void>((resolve) => {
    releaseResponse = resolve
  })
  let hasReceivedRequest = false
  let hasSentResponse = false

  server.use(
    graphqlApi.query(
      'Notifications',
      async () => {
        hasReceivedRequest = true
        await released
        hasSentResponse = true
        return HttpResponse.json({ data: { notifications: stalePage } })
      },
      { once: true },
    ),
  )

  return {
    releaseResponse,
    hasReceivedRequest: () => hasReceivedRequest,
    hasSentResponse: () => hasSentResponse,
  }
}

beforeAll(() => {
  vi.stubEnv('NEXT_PUBLIC_GRAPHQL_ENDPOINT', 'https://api.test/graphql')
})

beforeEach(() => {
  server.use(...notificationHandlers)
})

afterEach(() => {
  resetNotificationItems()
})

afterAll(() => {
  vi.unstubAllEnvs()
})

describe('useNotificationPanel', () => {
  it('패널을 다시 열 때 조회에 실패해도 이전 목록을 유지한다', async () => {
    const firstOpen = renderNotificationPanelHook()
    await waitFor(() => expect(firstOpen.result.current.notifications).toBeDefined())
    const notificationsBeforeFail = firstOpen.result.current.notifications
    firstOpen.unmount()

    failNotificationsQuery()
    const { result, queryClient } = renderNotificationPanelHook(firstOpen.queryClient)

    await waitFor(() => expect(queryClient.getQueryState(ALL_TAB_KEY)?.status).toBe('error'))
    expect(result.current.notifications).toEqual(notificationsBeforeFail)
    expect(result.current.hasLoadError).toBe(false)
  })

  it('읽음 처리 전에 시작한 조회가 늦게 끝나도 읽음 상태를 되돌리지 않는다', async () => {
    const firstOpen = renderNotificationPanelHook()
    await waitFor(() => expect(firstOpen.result.current.notifications).toBeDefined())
    const unread = firstOpen.result.current.notifications?.find(({ isRead }) => !isRead)
    const stalePage =
      firstOpen.queryClient.getQueryData<NotificationListData>(ALL_TAB_KEY)?.pages[0]
    if (!unread || !stalePage) {
      throw new Error('샘플에 읽지 않은 알림이 필요합니다.')
    }
    firstOpen.unmount()

    const staleRequest = delayNextNotificationsResponse(stalePage)
    const { result, unmount, queryClient } = renderNotificationPanelHook(firstOpen.queryClient)
    await waitFor(() => expect(staleRequest.hasReceivedRequest()).toBe(true))

    // 알림 링크 클릭과 함께 패널이 닫히는 흐름
    act(() => result.current.markAsRead(unread))
    unmount()
    const isUnreadMarkedInCache = () =>
      queryClient
        .getQueryData<NotificationListData>(ALL_TAB_KEY)
        ?.pages.flat()
        .find(({ id }) => id === unread.id)?.isRead
    await waitFor(() => expect(isUnreadMarkedInCache()).toBe(true))

    staleRequest.releaseResponse()
    await waitFor(() => expect(staleRequest.hasSentResponse()).toBe(true))
    await waitFor(() => expect(queryClient.isFetching()).toBe(0))

    expect(isUnreadMarkedInCache()).toBe(true)
  })

  it('다음 페이지 요청이 실패하면 목록은 유지하고 다시 자동으로 요청하지 않는다', async () => {
    failNextPages()
    const { result } = renderNotificationPanelHook()
    await waitFor(() => expect(result.current.canLoadMore).toBe(true))

    act(() => result.current.loadMore())

    await waitFor(() => {
      expect(result.current.isLoadingMore).toBe(false)
      expect(result.current.canLoadMore).toBe(false)
    })
    expect(result.current.notifications).toBeDefined()
    expect(result.current.hasLoadError).toBe(false)
  })
})
