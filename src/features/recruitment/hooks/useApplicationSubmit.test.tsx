import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, screen, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type {
  SaveApplicationDraftMutation,
  SaveApplicationDraftMutationVariables,
  SubmitApplicationMutation,
  SubmitApplicationMutationVariables,
} from '@/gql/graphql'
import { graphqlApi } from '@/mocks/graphqlApi'
import { server } from '@/mocks/server'
import { ToastProvider } from '@/providers/toastProvider'
import { useApplicationSubmit } from './useApplicationSubmit'
import type { PropsWithChildren } from 'react'

const POSTING_ID = 'posting-1'
const APPLICATION_ID = 'application-1'
const INPUT = { answers: [] }

const replace = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace }),
}))

beforeAll(() => {
  vi.stubEnv('NEXT_PUBLIC_GRAPHQL_ENDPOINT', 'https://api.test/graphql')
})

afterAll(() => {
  vi.unstubAllEnvs()
})

beforeEach(() => {
  replace.mockClear()
  server.use(
    graphqlApi.mutation<SaveApplicationDraftMutation, SaveApplicationDraftMutationVariables>(
      'SaveApplicationDraft',
      () =>
        HttpResponse.json({
          data: {
            saveApplicationDraft: { id: APPLICATION_ID, updatedAt: '2026-11-29T00:00:00Z' },
          },
        }),
    ),
  )
})

type SubmitResponse =
  | { data: SubmitApplicationMutation }
  | { data: null; errors: { message: string; extensions: { code: string } }[] }

function respondToSubmit(response: SubmitResponse) {
  server.use(
    graphqlApi.mutation<SubmitApplicationMutation, SubmitApplicationMutationVariables>(
      'SubmitApplication',
      () => HttpResponse.json(response),
    ),
  )
}

function respondWithError(code: string) {
  respondToSubmit({ errors: [{ message: '오류', extensions: { code } }], data: null })
}

function renderSubmit() {
  const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } })
  function Wrapper({ children }: PropsWithChildren) {
    return (
      <QueryClientProvider client={queryClient}>
        <ToastProvider>{children}</ToastProvider>
      </QueryClientProvider>
    )
  }
  return renderHook(() => useApplicationSubmit(POSTING_ID), { wrapper: Wrapper })
}

describe('useApplicationSubmit (MSW)', () => {
  it('제출하면 완료 토스트를 띄우고 내 지원으로 이동', async () => {
    respondToSubmit({ data: { submitApplication: { id: APPLICATION_ID } } })
    const { result } = renderSubmit()

    act(() => result.current.submit(INPUT))

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/applications'))
    expect(await screen.findByText('지원서를 제출했어요')).toBeInTheDocument()
  })

  it('이미 제출한 지원서면 완료 토스트 없이 내 지원으로 이동', async () => {
    respondWithError('APPLICATION_409')
    const onFail = vi.fn()
    const { result } = renderSubmit()

    act(() => result.current.submit(INPUT, onFail))

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/applications'))
    expect(screen.queryByText('지원서를 제출했어요')).not.toBeInTheDocument()
    expect(onFail).not.toHaveBeenCalled()
  })

  it('제출에 실패하면 이동하지 않고 실패 처리 후 안내', async () => {
    respondWithError('COMMON_500')
    const onFail = vi.fn()
    const { result } = renderSubmit()

    act(() => result.current.submit(INPUT, onFail))

    expect(
      await screen.findByText('지원서를 제출하지 못했어요. 잠시 후 다시 시도해 주세요.'),
    ).toBeInTheDocument()
    expect(onFail).toHaveBeenCalledOnce()
    expect(replace).not.toHaveBeenCalled()
  })
})
