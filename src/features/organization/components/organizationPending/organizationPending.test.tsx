import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import type { MyOrganizationReviewsQuery, MyOrganizationReviewsQueryVariables } from '@/gql/graphql'
import { graphqlApi } from '@/mocks/graphqlApi'
import { server } from '@/mocks/server'
import { OrganizationPending } from './organizationPending'

type Membership = MyOrganizationReviewsQuery['me']['memberships'][number]

const replace = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace }),
}))

const PENDING_MEMBERSHIP = {
  role: 'REPRESENTATIVE',
  organization: {
    id: 'org-1',
    name: 'UXUX',
    type: 'CLUB',
    scope: 'CAMPUS',
    email: null,
    reviewStatus: 'PENDING',
    rejectReason: null,
    proofLink: null,
    proofFileUrl: null,
    proofFileKey: null,
    createdAt: '2026-12-01T09:00:00Z',
    school: { name: '모집대학교' },
  },
} satisfies Membership

function respondMemberships(memberships: Membership[]) {
  server.use(
    graphqlApi.query<MyOrganizationReviewsQuery, MyOrganizationReviewsQueryVariables>(
      'MyOrganizationReviews',
      () => HttpResponse.json({ data: { me: { memberships } } }),
    ),
  )
}

function renderPending() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={queryClient}>
      <OrganizationPending />
    </QueryClientProvider>,
  )
}

beforeAll(() => {
  vi.stubEnv('NEXT_PUBLIC_GRAPHQL_ENDPOINT', 'https://api.test/graphql')
})

afterEach(() => {
  replace.mockClear()
})

afterAll(() => {
  vi.unstubAllEnvs()
})

describe('OrganizationPending', () => {
  it('서버의 심사 중인 단체 정보를 요약해 보여 줌', async () => {
    respondMemberships([PENDING_MEMBERSHIP])
    renderPending()

    expect(
      await screen.findByRole('heading', { name: '단체 인증을 심사 중이에요' }),
    ).toBeInTheDocument()
    expect(screen.getByText('UXUX · 동아리 · 교내')).toBeInTheDocument()
    expect(screen.getByText('모집대학교')).toBeInTheDocument()
    expect(screen.getByText('관리자 심사 중')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '지원자 모드로 둘러보기' })).toHaveAttribute(
      'href',
      '/',
    )
  })

  it('반려된 단체만 있으면 반려 사유와 다시 신청하기를 보여 줌', async () => {
    respondMemberships([
      {
        ...PENDING_MEMBERSHIP,
        organization: {
          ...PENDING_MEMBERSHIP.organization,
          reviewStatus: 'REJECTED',
          rejectReason: '동아리 등록증이 확인되지 않아요.',
        },
      },
    ])
    renderPending()

    expect(
      await screen.findByRole('heading', { name: '단체 인증이 반려됐어요' }),
    ).toBeInTheDocument()
    expect(screen.getByText('반려')).toBeInTheDocument()
    expect(screen.getByText('동아리 등록증이 확인되지 않아요.')).toBeInTheDocument()
    expect(screen.queryByText('관리자 심사 중')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: '다시 신청하기' })).toHaveAttribute(
      'href',
      '/organizations/new',
    )
    expect(screen.getByRole('link', { name: '지원자 모드로 둘러보기' })).toHaveAttribute(
      'href',
      '/',
    )
  })

  it('심사 중·반려 단체가 둘 다 있으면 심사 중인 단체를 보여 줌', async () => {
    respondMemberships([
      {
        ...PENDING_MEMBERSHIP,
        organization: { ...PENDING_MEMBERSHIP.organization, id: 'org-2', reviewStatus: 'REJECTED' },
      },
      PENDING_MEMBERSHIP,
    ])
    renderPending()

    expect(
      await screen.findByRole('heading', { name: '단체 인증을 심사 중이에요' }),
    ).toBeInTheDocument()
  })

  it('심사 중인 단체가 없으면 등록 시작 화면으로 보냄', async () => {
    respondMemberships([])
    renderPending()

    await vi.waitFor(() => expect(replace).toHaveBeenCalledWith('/organizations/start'))
  })
})
