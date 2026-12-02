import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { organizationKeys } from '@/features/organization/api/keys'
import { useOrganizationQuery } from '@/features/organization/api/queries'
import type {
  OrganizationProfileFieldsFragment,
  UpdateOrganizationMutation,
  UpdateOrganizationMutationVariables,
} from '@/gql/graphql'
import { orgLogoUploadHandlers, resetUploadedFiles } from '@/mocks/fileUploadHandlers'
import { graphqlApi } from '@/mocks/graphqlApi'
import { MOCK_ORGANIZATION_ID } from '@/mocks/mockOrganization'
import { server } from '@/mocks/server'
import { ToastProvider } from '@/providers/toastProvider'
import { OrganizationProfileSetupForm } from './organizationProfileSetupForm'

const replace = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace }),
}))

const SAVED_LOGO_URL = 'https://cdn.test/logo.png'

// 승인 직후라 아무것도 저장하지 않은 학생회, 활동 분야 없이 저장 가능
const NEW_ORGANIZATION: OrganizationProfileFieldsFragment = {
  id: MOCK_ORGANIZATION_ID,
  name: '샘플 단체',
  type: 'STUDENT_COUNCIL',
  scope: 'CAMPUS',
  reviewStatus: 'APPROVED',
  school: { name: '샘플대학교' },
  logoUrl: null,
  tagline: null,
  description: null,
  email: null,
  fields: [],
  keywords: [],
  links: [],
}

// 화면처럼 캐시의 단체를 넘겨 로고 저장 결과가 폼에 반영되게 함
function CachedSetupForm() {
  const { data } = useOrganizationQuery(MOCK_ORGANIZATION_ID)
  return data ? <OrganizationProfileSetupForm organization={data} /> : null
}

function renderForm() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  })
  queryClient.setQueryData(organizationKeys.detail(MOCK_ORGANIZATION_ID), NEW_ORGANIZATION)
  const { container } = render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <CachedSetupForm />
      </ToastProvider>
    </QueryClientProvider>,
  )
  return container
}

type Requests = {
  logo: number
  profile: number
  markSeen: number
}

// 안내 기록은 shouldMarkFail이 true인 동안 실패
function mockRequests(shouldMarkFail: () => boolean = () => false) {
  const requests: Requests = { logo: 0, profile: 0, markSeen: 0 }
  server.use(
    graphqlApi.mutation('UpdateOrganizationLogo', () => {
      requests.logo += 1
      return HttpResponse.json({
        data: { updateOrganizationLogo: { ...NEW_ORGANIZATION, logoUrl: SAVED_LOGO_URL } },
      })
    }),
    graphqlApi.mutation<UpdateOrganizationMutation, UpdateOrganizationMutationVariables>(
      'UpdateOrganization',
      ({ variables: { input } }) => {
        requests.profile += 1
        return HttpResponse.json({
          data: {
            updateOrganization: {
              ...NEW_ORGANIZATION,
              logoUrl: SAVED_LOGO_URL,
              tagline: input.tagline,
              keywords: input.keywords,
              links: input.links.map((url, index) => ({ id: `link-${index}`, url })),
            },
          },
        })
      },
    ),
    graphqlApi.mutation('MarkApprovalNoticeSeen', () => {
      requests.markSeen += 1
      if (shouldMarkFail()) {
        return HttpResponse.json({
          errors: [{ message: '서버 오류', extensions: { code: 'COMMON_500' } }],
          data: null,
        })
      }
      return HttpResponse.json({
        data: {
          markApprovalNoticeSeen: {
            id: MOCK_ORGANIZATION_ID,
            approvalNoticeSeenAt: '2026-12-03T00:00:00Z',
          },
        },
      })
    }),
  )
  return requests
}

async function fillRequired(user: UserEvent, container: HTMLElement) {
  const fileInput = container.querySelector<HTMLInputElement>('input[type=file]')

  if (!fileInput) {
    throw new Error('파일 입력 없음')
  }

  await user.upload(fileInput, new File(['logo'], 'logo.png', { type: 'image/png' }))
  await user.type(screen.getByRole('textbox', { name: /한 줄 소개/ }), '디자인 동아리')
  await user.type(screen.getByRole('combobox', { name: /검색 키워드/ }), 'UX{Enter}')
  await user.type(screen.getByRole('textbox', { name: 'SNS/웹사이트 링크' }), 'instagram.com/a')
}

describe('OrganizationProfileSetupForm', () => {
  beforeEach(() => {
    // 로고 업로드는 실서버로 가서 기본 handler에 없음
    server.use(...orgLogoUploadHandlers)
    vi.stubEnv('NEXT_PUBLIC_GRAPHQL_ENDPOINT', 'https://api.test/graphql')
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:logo')
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined)
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllEnvs()
    replace.mockReset()
    resetUploadedFiles()
  })

  it('필수 항목을 모두 채워야 저장하고 시작하기 활성', async () => {
    const user = userEvent.setup()
    const container = renderForm()
    const startButton = screen.getByRole('button', { name: '저장하고 시작하기' })

    expect(startButton).toBeDisabled()
    await fillRequired(user, container)

    expect(startButton).toBeEnabled()
  })

  it('저장하면 개설 안내를 본 것으로 기록하고 운영진 홈으로 이동', async () => {
    const user = userEvent.setup()
    const container = renderForm()
    const requests = mockRequests()

    await fillRequired(user, container)
    await user.click(screen.getByRole('button', { name: '저장하고 시작하기' }))

    expect(await screen.findByText('단체 프로필을 저장했어요')).toBeInTheDocument()
    expect(replace).toHaveBeenCalledWith('/manage')
    expect(requests).toEqual({ logo: 1, profile: 1, markSeen: 1 })
  })

  it('안내 기록이 실패하면 머물고, 다시 누르면 로고를 다시 올리지 않고 이동', async () => {
    const user = userEvent.setup()
    const container = renderForm()
    let shouldMarkFail = true
    const requests = mockRequests(() => shouldMarkFail)

    await fillRequired(user, container)
    await user.click(screen.getByRole('button', { name: '저장하고 시작하기' }))

    expect(await screen.findByText('프로필은 저장했지만 시작하지 못했어요')).toBeInTheDocument()
    expect(replace).not.toHaveBeenCalled()

    shouldMarkFail = false
    await user.click(screen.getByRole('button', { name: '저장하고 시작하기' }))

    expect(await screen.findByText('단체 프로필을 저장했어요')).toBeInTheDocument()
    expect(replace).toHaveBeenCalledWith('/manage')
    expect(requests).toEqual({ logo: 1, profile: 2, markSeen: 2 })
  })
})
