import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import type { MeQuery, MeQueryVariables } from '@/gql/graphql'
import { graphqlApi } from '@/mocks/graphqlApi'
import { server } from '@/mocks/server'
import { ToastProvider } from '@/providers/toastProvider'
import { OrganizationSwitcher } from './organizationSwitcher'

type Membership = MeQuery['me']['memberships'][number]

const push = vi.fn()
const replace = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, replace }),
  useParams: () => ({}),
}))
// 쿠키 저장은 서버 함수라 테스트에서 대신 둠
vi.mock('@/features/organization/server/saveCurrentOrganization', () => ({
  saveCurrentOrganization: vi.fn(),
}))

function createMembership(id: string, reviewStatus: Membership['organization']['reviewStatus']) {
  return {
    role: 'REPRESENTATIVE',
    organization: { id, name: `단체 ${id}`, logoUrl: null, reviewStatus },
  } satisfies Membership
}

function respondMemberships(memberships: Membership[]) {
  server.use(
    graphqlApi.query<MeQuery, MeQueryVariables>('Me', () =>
      HttpResponse.json({
        data: { me: { id: 'user-1', name: '김모집', profileImageUrl: null, memberships } },
      }),
    ),
  )
}

function renderSwitcher() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <OrganizationSwitcher savedOrganizationId={undefined} />
      </ToastProvider>
    </QueryClientProvider>,
  )
  return userEvent.setup()
}

beforeAll(() => {
  vi.stubEnv('NEXT_PUBLIC_GRAPHQL_ENDPOINT', 'https://api.test/graphql')
})

afterEach(() => {
  push.mockClear()
  replace.mockClear()
})

afterAll(() => {
  vi.unstubAllEnvs()
})

describe('OrganizationSwitcher', () => {
  it('승인된 단체만 목록에 보여 주고, 새 단체 등록은 등록 1단계로 이동', async () => {
    respondMemberships([createMembership('1', 'APPROVED'), createMembership('2', 'PENDING')])
    const user = renderSwitcher()

    await user.click(await screen.findByRole('button', { name: '단체 1 단체 선택' }))
    expect(screen.queryByText('단체 2')).not.toBeInTheDocument()

    await user.click(screen.getByRole('menuitem', { name: '새 단체 등록' }))
    expect(push).toHaveBeenCalledWith('/organizations/new')
  })

  it('승인된 단체 없이 심사 중이면 심사 대기로 보냄', async () => {
    respondMemberships([createMembership('1', 'PENDING')])
    renderSwitcher()
    await vi.waitFor(() => expect(replace).toHaveBeenCalledWith('/organizations/pending'))
  })

  it('소속 단체가 없으면 운영진 시작으로 보냄', async () => {
    respondMemberships([])
    renderSwitcher()
    await vi.waitFor(() => expect(replace).toHaveBeenCalledWith('/organizations/start'))
  })
})
