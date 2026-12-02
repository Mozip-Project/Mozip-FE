import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { resetOrganizationOpening } from '@/features/organization/mocks/organizationOpeningHandlers'
import type { OrganizationOpeningQuery, OrganizationOpeningQueryVariables } from '@/gql/graphql'
import { graphqlApi } from '@/mocks/graphqlApi'
import { MOCK_ORGANIZATION_ID } from '@/mocks/mockOrganization'
import { server } from '@/mocks/server'
import { ToastProvider } from '@/providers/toastProvider'
import { OrganizationOpeningGate } from './organizationOpeningGate'

function respondOrganization(trialEndsAt: string | null, name = 'UXUX') {
  server.use(
    graphqlApi.query<OrganizationOpeningQuery, OrganizationOpeningQueryVariables>(
      'OrganizationOpening',
      () =>
        HttpResponse.json({
          data: { organization: { id: MOCK_ORGANIZATION_ID, name, trialEndsAt } },
        }),
    ),
  )
}

function renderGate() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const view = (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <OrganizationOpeningGate
          savedOrganizationId={undefined}
          loadingFallback={<p>불러오는 중</p>}
        >
          <p>운영진 홈</p>
        </OrganizationOpeningGate>
      </ToastProvider>
    </QueryClientProvider>
  )
  const { unmount } = render(view)
  // 운영진 홈에 다시 들어온 것처럼 새로 그림
  function remount() {
    unmount()
    render(view)
  }
  return { user: userEvent.setup(), remount }
}

beforeAll(() => {
  vi.stubEnv('NEXT_PUBLIC_GRAPHQL_ENDPOINT', 'https://api.test/graphql')
})

afterEach(() => {
  resetOrganizationOpening()
})

afterAll(() => {
  vi.unstubAllEnvs()
})

describe('OrganizationOpeningGate', () => {
  it('승인 후 처음이면 개설 완료 안내를 보여 주고, 다시 들어오면 운영진 홈', async () => {
    respondOrganization('2026-12-31T00:00:00Z')
    const { remount } = renderGate()

    expect(await screen.findByRole('heading', { name: 'UXUX가 개설됐어요' })).toBeInTheDocument()
    expect(screen.getByText('첫 가입 단체에는 무료 체험을 드려요.')).toBeInTheDocument()
    expect(screen.getByText('첫 가입 무료 체험')).toBeInTheDocument()
    expect(screen.getByText('UP하기 3회 지급 (공고 상단 재노출)')).toBeInTheDocument()
    expect(screen.queryByText('운영진 홈')).not.toBeInTheDocument()

    // 뜬 순간 본 것으로 기록되는지 다시 들어와 확인
    await vi.waitFor(() =>
      expect(localStorage.getItem('mozip-mock-approval-notice-seen')).toContain(
        MOCK_ORGANIZATION_ID,
      ),
    )
    remount()
    expect(await screen.findByText('운영진 홈')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: /개설됐어요/ })).not.toBeInTheDocument()
  })

  it('무료 체험이 없는 단체는 혜택 안내 없이 보여 주고, 받침이 있으면 이를 붙임', async () => {
    respondOrganization(null, '모집단')
    renderGate()

    expect(await screen.findByRole('heading', { name: '모집단이 개설됐어요' })).toBeInTheDocument()
    expect(screen.queryByText('첫 가입 무료 체험')).not.toBeInTheDocument()
    expect(screen.queryByText('첫 가입 단체에는 무료 체험을 드려요.')).not.toBeInTheDocument()
  })

  it('단체 프로필 설정하기는 준비 중 안내', async () => {
    respondOrganization('2026-12-31T00:00:00Z')
    const { user } = renderGate()

    await user.click(await screen.findByRole('button', { name: '단체 프로필 설정하기' }))

    expect(await screen.findByText('준비 중인 기능이에요')).toBeInTheDocument()
  })
})
