import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { accountEditHandlers } from '@/features/account/mocks/accountEditHandlers'
import { accountHandlers, resetMyAccount } from '@/features/account/mocks/accountHandlers'
import type {
  MyAccountFieldsFragment,
  MyAccountQuery,
  MyAccountQueryVariables,
  UpdateNotificationSettingsMutation,
  UpdateNotificationSettingsMutationVariables,
} from '@/gql/graphql'
import { graphqlApi } from '@/mocks/graphqlApi'
import { server } from '@/mocks/server'
import { accountKeys } from './keys'
import {
  useMyAccountQuery,
  useUpdateNotificationSettingsMutation,
  useUpdateProfileMutation,
} from './queries'
import type { ReactNode } from 'react'

function renderNotificationSettingHooks() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })

  function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  }

  const { result } = renderHook(
    () => ({ account: useMyAccountQuery(), mutation: useUpdateNotificationSettingsMutation() }),
    { wrapper: Wrapper },
  )
  return { result, queryClient }
}

async function renderLoadedHooks() {
  const rendered = renderNotificationSettingHooks()
  await waitFor(() => expect(rendered.result.current.account.isSuccess).toBe(true))

  const initialAccount = rendered.result.current.account.data
  if (!initialAccount) {
    throw new Error('계정 설정 조회 결과 없음')
  }
  return { ...rendered, initialAccount }
}

function getSettings(account: MyAccountFieldsFragment | undefined) {
  return account?.notificationSettings
}

type HeldRequest = {
  input: UpdateNotificationSettingsMutationVariables['input']
  // true면 보낸 값으로 덮어쓰고 성공 응답, false면 저장하지 않고 오류 응답
  respond: (isSuccess: boolean) => void
}

// 요청마다 응답 시점과 성공 여부를 테스트가 정함
function holdNotificationSettingRequests(initialAccount: MyAccountFieldsFragment) {
  const requests: HeldRequest[] = []
  let serverSettings = { ...initialAccount.notificationSettings }

  server.use(
    graphqlApi.mutation<
      UpdateNotificationSettingsMutation,
      UpdateNotificationSettingsMutationVariables
    >('UpdateNotificationSettings', async ({ variables }) => {
      const isSuccess = await new Promise<boolean>((respond) =>
        requests.push({ input: variables.input, respond }),
      )
      if (!isSuccess) {
        return HttpResponse.json({
          errors: [{ message: '서버 오류', extensions: { code: 'COMMON_500' } }],
          data: null,
        })
      }
      // 보낸 값으로 덮어쓰되 마케팅 수신은 null이면 유지
      const { marketingAgreed, ...input } = variables.input
      serverSettings = {
        ...input,
        marketingAgreed: marketingAgreed ?? serverSettings.marketingAgreed,
      }
      return HttpResponse.json({ data: { updateNotificationSettings: serverSettings } })
    }),
    graphqlApi.query<MyAccountQuery, MyAccountQueryVariables>('MyAccount', () =>
      HttpResponse.json({
        data: { me: { ...initialAccount, notificationSettings: serverSettings } },
      }),
    ),
  )
  return requests
}

beforeAll(() => {
  vi.stubEnv('NEXT_PUBLIC_GRAPHQL_ENDPOINT', 'https://api.test/graphql')
})

// 마이페이지는 실서버라 전역 handler에 없어 테스트에서만 등록
beforeEach(() => {
  server.use(...accountHandlers, ...accountEditHandlers)
})

afterEach(() => {
  resetMyAccount()
})

afterAll(() => {
  vi.unstubAllEnvs()
})

describe('useUpdateNotificationSettingsMutation', () => {
  it('연달아 바꾸면 화면은 바로 바뀌고, 요청은 차례로 보내 두 변경이 모두 남음', async () => {
    const { result, queryClient, initialAccount } = await renderLoadedHooks()
    const requests = holdNotificationSettingRequests(initialAccount)

    act(() => result.current.mutation.mutate({ key: 'notifyScrap', isEnabled: false }))
    act(() => result.current.mutation.mutate({ key: 'notifyOperator', isEnabled: false }))

    await waitFor(() =>
      expect(getSettings(result.current.account.data)).toMatchObject({
        notifyScrap: false,
        notifyOperator: false,
      }),
    )
    await waitFor(() => expect(requests).toHaveLength(1))

    act(() => requests[0]?.respond(true))
    await waitFor(() => expect(requests).toHaveLength(2))
    expect(requests[1]?.input).toMatchObject({ notifyScrap: false, notifyOperator: false })

    act(() => requests[1]?.respond(true))
    await waitFor(() => expect(queryClient.isMutating()).toBe(0))
    expect(getSettings(result.current.account.data)).toMatchObject({
      notifyScrap: false,
      notifyOperator: false,
    })
  })

  it('앞 요청이 실패하면 뒤 요청은 되돌린 값으로 보내 실패한 토글은 원래대로 남음', async () => {
    const { result, queryClient, initialAccount } = await renderLoadedHooks()
    const requests = holdNotificationSettingRequests(initialAccount)

    act(() => result.current.mutation.mutate({ key: 'notifyScrap', isEnabled: false }))
    act(() => result.current.mutation.mutate({ key: 'notifyOperator', isEnabled: false }))
    await waitFor(() => expect(requests).toHaveLength(1))

    act(() => requests[0]?.respond(false))
    await waitFor(() => expect(requests).toHaveLength(2))
    expect(requests[1]?.input).toMatchObject({ notifyScrap: true, notifyOperator: false })

    act(() => requests[1]?.respond(true))
    await waitFor(() => expect(queryClient.isMutating()).toBe(0))
    expect(getSettings(result.current.account.data)).toMatchObject({
      notifyScrap: true,
      notifyOperator: false,
    })
  })
  it('뒤에 바꾼 토글 값은 앞 요청에 실리지 않아, 뒤 요청이 실패하면 그 토글만 원래대로 남음', async () => {
    const { result, queryClient, initialAccount } = await renderLoadedHooks()
    const requests = holdNotificationSettingRequests(initialAccount)

    act(() => result.current.mutation.mutate({ key: 'notifyScrap', isEnabled: false }))
    act(() => result.current.mutation.mutate({ key: 'notifyOperator', isEnabled: false }))
    await waitFor(() => expect(requests).toHaveLength(1))
    expect(requests[0]?.input).toMatchObject({ notifyScrap: false, notifyOperator: true })

    act(() => requests[0]?.respond(true))
    await waitFor(() => expect(requests).toHaveLength(2))
    act(() => requests[1]?.respond(false))
    await waitFor(() => expect(queryClient.isMutating()).toBe(0))

    expect(getSettings(result.current.account.data)).toMatchObject({
      notifyScrap: false,
      notifyOperator: true,
    })
  })

  it('같은 토글을 여러 번 바꾸다 앞 요청이 실패해도 마지막 입력을 화면에 남기고 서버로 보냄', async () => {
    const { result, queryClient, initialAccount } = await renderLoadedHooks()
    const requests = holdNotificationSettingRequests(initialAccount)

    act(() => result.current.mutation.mutate({ key: 'notifyScrap', isEnabled: false }))
    act(() => result.current.mutation.mutate({ key: 'notifyScrap', isEnabled: true }))
    act(() => result.current.mutation.mutate({ key: 'notifyScrap', isEnabled: false }))
    await waitFor(() => expect(requests).toHaveLength(1))

    act(() => requests[0]?.respond(false))
    await waitFor(() => expect(requests).toHaveLength(2))
    expect(getSettings(result.current.account.data)?.notifyScrap).toBe(false)
    expect(requests[1]?.input.notifyScrap).toBe(true)

    act(() => requests[1]?.respond(true))
    await waitFor(() => expect(requests).toHaveLength(3))
    expect(requests[2]?.input.notifyScrap).toBe(false)

    act(() => requests[2]?.respond(true))
    await waitFor(() => expect(queryClient.isMutating()).toBe(0))
    expect(getSettings(result.current.account.data)?.notifyScrap).toBe(false)
  })
})

describe('useUpdateProfileMutation', () => {
  it('저장 전에 시작된 조회가 늦게 도착해도 저장한 값을 이전 값으로 덮지 않음', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })

    function Wrapper({ children }: { children: ReactNode }) {
      return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    }

    const { result } = renderHook(
      () => ({ account: useMyAccountQuery(), mutation: useUpdateProfileMutation() }),
      { wrapper: Wrapper },
    )
    await waitFor(() => expect(result.current.account.isSuccess).toBe(true))
    const staleAccount = result.current.account.data

    let releaseRefetch = () => {}
    server.use(
      graphqlApi.query('MyAccount', async () => {
        await new Promise<void>((resolve) => {
          releaseRefetch = resolve
        })
        return HttpResponse.json({ data: { me: staleAccount } })
      }),
    )
    // 조회 중 여부는 렌더링 추적과 무관하게 QueryClient에서 직접 확인
    const isAccountFetching = () => queryClient.isFetching({ queryKey: accountKeys.myAccount }) > 0
    act(() => void result.current.account.refetch())
    await waitFor(() => expect(isAccountFetching()).toBe(true))

    act(() => result.current.mutation.mutate({ name: '이모집' }))
    await waitFor(() => expect(result.current.mutation.isSuccess).toBe(true))
    act(() => releaseRefetch())

    await waitFor(() => expect(isAccountFetching()).toBe(false))
    expect(queryClient.getQueryData<MyAccountFieldsFragment>(accountKeys.myAccount)?.name).toBe(
      '이모집',
    )
  })
})
