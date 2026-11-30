import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { organizationKeys } from '@/features/organization/api/organizer/keys'
import { useOrganizationQuery } from '@/features/organization/api/organizer/queries'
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
import { OrganizationProfileForm } from './organizationProfileForm'

// 이탈 확인의 화면 이동용, 테스트에서는 이동하지 않음
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}))

// jsdom에 없어 고정 헤더 높이 측정용으로 대신 둠
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

// 저장 중 상태를 확인할 수 있게 늦춘 응답 시간
const SLOW_SAVE_DELAY_MS = 100
const SAVED_LOGO_URL = 'https://cdn.test/logo.png'

// 아직 아무것도 저장하지 않은 학생회, 활동 분야 없이 저장 가능
const EMPTY_ORGANIZATION: OrganizationProfileFieldsFragment = {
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
function CachedOrganizationProfileForm() {
  const { data } = useOrganizationQuery(MOCK_ORGANIZATION_ID)
  return data ? <OrganizationProfileForm organization={data} /> : null
}

function renderForm() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  })
  queryClient.setQueryData(organizationKeys.detail(MOCK_ORGANIZATION_ID), EMPTY_ORGANIZATION)
  const { container } = render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <CachedOrganizationProfileForm />
      </ToastProvider>
    </QueryClientProvider>,
  )
  return container
}

function toSavedOrganization({
  input,
}: UpdateOrganizationMutationVariables): OrganizationProfileFieldsFragment {
  return {
    ...EMPTY_ORGANIZATION,
    logoUrl: SAVED_LOGO_URL,
    tagline: input.tagline,
    keywords: input.keywords,
    links: input.links.map((url, index) => ({ id: `link-${index}`, url })),
  }
}

type SaveRequests = {
  logo: number
  profile: number
}

// 로고·정보 저장 요청 수를 세고, 정보 저장은 응답을 넘겨받은 함수에 맡김
function mockSave(
  respondProfile: (
    variables: UpdateOrganizationMutationVariables,
  ) => Promise<Response> | Response = (variables) =>
    HttpResponse.json<{ data: UpdateOrganizationMutation }>({
      data: { updateOrganization: toSavedOrganization(variables) },
    }),
) {
  const requests: SaveRequests = { logo: 0, profile: 0 }
  server.use(
    graphqlApi.mutation('UpdateOrganizationLogo', () => {
      requests.logo += 1
      return HttpResponse.json({
        data: { updateOrganizationLogo: { ...EMPTY_ORGANIZATION, logoUrl: SAVED_LOGO_URL } },
      })
    }),
    graphqlApi.mutation<UpdateOrganizationMutation, UpdateOrganizationMutationVariables>(
      'UpdateOrganization',
      ({ variables }) => {
        requests.profile += 1
        return respondProfile(variables)
      },
    ),
  )
  return requests
}

function saveError(message: string, extensions: Record<string, unknown>) {
  return HttpResponse.json({ errors: [{ message, extensions }], data: null })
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

describe('OrganizationProfileForm', () => {
  beforeEach(() => {
    // 로고 업로드는 실서버로 가서 기본 handler에 없음
    server.use(...orgLogoUploadHandlers)
    vi.stubGlobal('ResizeObserver', ResizeObserverStub)
    vi.stubEnv('NEXT_PUBLIC_GRAPHQL_ENDPOINT', 'https://api.test/graphql')
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:logo')
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined)
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    resetUploadedFiles()
  })

  it('로고 업로드가 실패하면 아무것도 저장하지 않고 업로드 실패 안내', async () => {
    const user = userEvent.setup()
    const container = renderForm()
    const requests = mockSave()
    server.use(
      http.post(
        '*/api/files/presigned-url',
        () =>
          HttpResponse.json(
            { success: false, code: 'FILE_413', message: '허용 용량을 초과했어요.', data: null },
            { status: 413 },
          ),
        { once: true },
      ),
    )

    await fillRequired(user, container)
    await user.click(screen.getByRole('button', { name: '저장' }))

    expect(await screen.findByText('로고를 업로드하지 못했어요')).toBeInTheDocument()
    expect(screen.getByText('허용 용량을 초과했어요.')).toBeInTheDocument()
    expect(requests).toEqual({ logo: 0, profile: 0 })
    expect(screen.getByRole('button', { name: '저장' })).toBeEnabled()
  })

  it('로고만 바뀌고 정보 저장이 실패하면 알리고, 다시 저장할 때 로고는 올리지 않음', async () => {
    const user = userEvent.setup()
    const container = renderForm()
    let shouldFail = true
    const requests = mockSave((variables) => {
      if (shouldFail) {
        shouldFail = false
        return saveError('저장 실패', { code: 'COMMON_500' })
      }
      return HttpResponse.json({ data: { updateOrganization: toSavedOrganization(variables) } })
    })

    await fillRequired(user, container)
    await user.click(screen.getByRole('button', { name: '저장' }))

    expect(await screen.findByText('로고만 바꾸고 나머지는 저장하지 못했어요')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '저장' }))

    expect(await screen.findByText('단체 프로필을 저장했어요')).toBeInTheDocument()
    expect(requests).toEqual({ logo: 1, profile: 2 })
  })

  it('저장 중에는 입력을 잠그고 끝나면 다시 편집 가능', async () => {
    const user = userEvent.setup()
    const container = renderForm()
    mockSave(async (variables) => {
      await delay(SLOW_SAVE_DELAY_MS)
      return HttpResponse.json({ data: { updateOrganization: toSavedOrganization(variables) } })
    })

    await fillRequired(user, container)
    await user.click(screen.getByRole('button', { name: '저장' }))

    const introduction = screen.getByRole('textbox', { name: /한 줄 소개/ })
    await waitFor(() => expect(introduction).toBeDisabled())
    expect(await screen.findByText('단체 프로필을 저장했어요')).toBeInTheDocument()
    expect(introduction).toBeEnabled()
  })

  it('서버 입력 오류는 해당 칸에 표시하고 잠금이 풀린 뒤 포커스 이동', async () => {
    const user = userEvent.setup()
    const container = renderForm()
    mockSave(() =>
      saveError('입력값을 확인해 주세요.', {
        code: 'COMMON_400',
        fieldErrors: [{ field: 'tagline', message: '한 줄 소개를 확인해 주세요.' }],
      }),
    )

    await fillRequired(user, container)
    await user.click(screen.getByRole('button', { name: '저장' }))

    const introduction = screen.getByRole('textbox', { name: /한 줄 소개/ })
    // 로고는 저장된 뒤라 부분 저장 안내에도 같은 문구가 뜸
    expect(await screen.findAllByText('한 줄 소개를 확인해 주세요.')).not.toHaveLength(0)
    expect(introduction).toHaveAttribute('aria-invalid', 'true')
    await waitFor(() => expect(introduction).toHaveFocus())
  })
})
