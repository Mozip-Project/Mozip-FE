import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  MOCK_ORGANIZATION_EMAIL_CODE,
  organizationRegisterHandlers,
  resetOrganizationRegister,
  TAKEN_ORGANIZATION_EMAIL,
  TAKEN_ORGANIZATION_NAME,
} from '@/features/organization/mocks/organizationRegisterHandlers'
import type { ReviewOrganization } from '@/features/organization/utils/organizationReview'
import type {
  CreateOrganizationInput,
  CreateOrganizationMutation,
  CreateOrganizationMutationVariables,
  RegisterOrganizationSchoolQuery,
  RegisterOrganizationSchoolQueryVariables,
  ResubmitOrganizationMutation,
  ResubmitOrganizationMutationVariables,
} from '@/gql/graphql'
import {
  orgProofUploadHandlers,
  resetUploadedFiles,
  STORAGE_CORS_HEADERS,
} from '@/mocks/fileUploadHandlers'
import { graphqlApi } from '@/mocks/graphqlApi'
import { server } from '@/mocks/server'
import { ToastProvider } from '@/providers/toastProvider'
import { OrganizationRegisterForm } from './organizationRegisterForm'

const SCHOOL = { id: '1', name: '모집대학교' }

const replace = vi.fn()
const push = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace, push }),
}))

beforeAll(() => {
  vi.stubEnv('NEXT_PUBLIC_GRAPHQL_ENDPOINT', 'https://api.test/graphql')
})

beforeEach(() => {
  server.use(
    ...organizationRegisterHandlers,
    ...orgProofUploadHandlers,
    graphqlApi.query<RegisterOrganizationSchoolQuery, RegisterOrganizationSchoolQueryVariables>(
      'RegisterOrganizationSchool',
      () => HttpResponse.json({ data: { me: { school: SCHOOL } } }),
    ),
  )
})

afterEach(() => {
  resetOrganizationRegister()
  resetUploadedFiles()
  replace.mockClear()
  push.mockClear()
  document.querySelectorAll('[data-testid="gnb-link"]').forEach((link) => link.remove())
})

afterAll(() => {
  vi.unstubAllEnvs()
})

function renderForm(rejectedOrganization: ReviewOrganization | null = null) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <OrganizationRegisterForm rejectedOrganization={rejectedOrganization} />
      </ToastProvider>
    </QueryClientProvider>,
  )
  return userEvent.setup()
}

async function checkName(user: UserEvent, name: string) {
  await user.type(screen.getByRole('textbox', { name: /단체 이름/ }), name)
  await user.click(screen.getByRole('button', { name: '중복 확인' }))
}

async function fillInfoStep(user: UserEvent) {
  await checkName(user, 'UXUX')
  await screen.findByText('사용 가능')
  await user.click(screen.getByRole('radio', { name: '동아리' }))
  await user.click(screen.getByRole('radio', { name: '연합' }))
  await user.click(screen.getByRole('button', { name: '다음' }))
}

async function verifyEmail(user: UserEvent) {
  await user.type(screen.getByRole('textbox', { name: /단체 공식 이메일/ }), 'uxux@gmail.com')
  await user.click(screen.getByRole('button', { name: '인증메일 받기' }))
  await user.type(
    await screen.findByRole('textbox', { name: /인증코드/ }),
    MOCK_ORGANIZATION_EMAIL_CODE,
  )
  await user.click(screen.getByRole('button', { name: '확인' }))
  await screen.findByText('인증 완료')
}

function getProofFileInput() {
  const input = document.querySelector<HTMLInputElement>('input[type=file]')
  if (!input) {
    throw new Error('증빙 파일 입력 없음')
  }
  return input
}

// 저장소 업로드를 테스트가 풀 때까지 붙잡아 올리는 중 상태를 확인
function holdStorageUpload() {
  let release = () => {}
  server.use(
    http.put('https://upload.mock.mozip.test/*', async () => {
      await new Promise<void>((resolve) => {
        release = resolve
      })
      return new HttpResponse(null, { status: 200, headers: STORAGE_CORS_HEADERS })
    }),
  )
  return () => release()
}

const PROOF_PDF = new File(['proof'], 'UXUX_동아리등록증.pdf', { type: 'application/pdf' })

describe('OrganizationRegisterForm 단체 정보 단계', () => {
  it('이름 중복 확인·유형·범위를 모두 마쳐야 다음 버튼이 활성화된다', async () => {
    const user = renderForm()
    const nextButton = screen.getByRole('button', { name: '다음' })

    await user.click(screen.getByRole('radio', { name: '학회' }))
    await user.click(screen.getByRole('radio', { name: '연합' }))
    await user.type(screen.getByRole('textbox', { name: /단체 이름/ }), 'UXUX')
    expect(nextButton).toBeDisabled()

    await user.click(screen.getByRole('button', { name: '중복 확인' }))
    expect(await screen.findByText('사용 가능')).toBeInTheDocument()
    expect(nextButton).toBeEnabled()
  })

  it('중복 확인은 이름을 입력해야 활성화, 통과하면 버튼 대신 사용 가능 표시, 이름을 고치면 다시 확인', async () => {
    const user = renderForm()
    expect(screen.getByRole('button', { name: '중복 확인' })).toBeDisabled()

    await checkName(user, 'UXUX')
    expect(await screen.findByText('사용 가능')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '중복 확인' })).not.toBeInTheDocument()

    // 사용 가능 표시가 붙으면 입력칸을 다시 그려 새로 찾음
    await user.type(screen.getByRole('textbox', { name: /단체 이름/ }), '2')
    expect(screen.queryByText('사용 가능')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: '중복 확인' })).toBeEnabled()
  })

  it('이미 있는 이름이면 안내하고, 같은 이름으로는 다시 확인하지 않음', async () => {
    const user = renderForm()

    await checkName(user, TAKEN_ORGANIZATION_NAME)

    expect(await screen.findByText('이미 등록된 단체 이름이에요.')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: /단체 이름/ })).toHaveAttribute(
      'aria-invalid',
      'true',
    )
    expect(screen.getByRole('button', { name: '중복 확인' })).toBeDisabled()
  })

  it('30자까지만 입력되고, 더 입력하려 하면 안내와 함께 중복 확인을 막음', async () => {
    const user = renderForm()
    const nameInput = screen.getByRole('textbox', { name: /단체 이름/ })
    const checkButton = screen.getByRole('button', { name: '중복 확인' })

    await user.type(nameInput, 'a'.repeat(30))
    expect(screen.queryByText('최대 30자까지 입력할 수 있어요.')).not.toBeInTheDocument()
    expect(checkButton).toBeEnabled()

    await user.type(nameInput, 'a')
    expect(nameInput).toHaveValue('a'.repeat(30))
    expect(screen.getByText('최대 30자까지 입력할 수 있어요.')).toBeInTheDocument()
    expect(nameInput).toHaveAttribute('aria-invalid', 'true')
    expect(checkButton).toBeDisabled()

    await user.type(nameInput, '{Backspace}')
    expect(screen.queryByText('최대 30자까지 입력할 수 있어요.')).not.toBeInTheDocument()
    expect(checkButton).toBeEnabled()
  })

  it('30자를 넘는 글을 붙여 넣으면 안내', async () => {
    const user = renderForm()

    await user.click(screen.getByRole('textbox', { name: /단체 이름/ }))
    await user.paste('a'.repeat(35))

    expect(screen.getByRole('textbox', { name: /단체 이름/ })).toHaveValue('a'.repeat(30))
    expect(screen.getByText('최대 30자까지 입력할 수 있어요.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '중복 확인' })).toBeDisabled()
  })

  it('학생회를 고르면 연합을 고를 수 없고, 골라 둔 연합은 교내로 바뀐다', async () => {
    const user = renderForm()

    await user.click(screen.getByRole('radio', { name: '연합' }))
    await user.click(screen.getByRole('radio', { name: '학생회' }))

    expect(screen.getByRole('radio', { name: '연합' })).toBeDisabled()
    expect(screen.getByRole('radio', { name: '교내' })).toBeChecked()
    expect(await screen.findByDisplayValue(SCHOOL.name)).toBeDisabled()

    await user.click(screen.getByRole('radio', { name: '동아리' }))
    expect(screen.getByRole('radio', { name: '연합' })).toBeEnabled()
  })

  it('교내면 학교 인증 정보의 학교를 수정할 수 없게 보여 주고, 연합이면 숨긴다', async () => {
    const user = renderForm()

    await user.click(screen.getByRole('radio', { name: '교내' }))
    const schoolField = await screen.findByDisplayValue(SCHOOL.name)
    expect(schoolField).toBeDisabled()

    await user.click(screen.getByRole('radio', { name: '연합' }))
    expect(screen.queryByRole('textbox', { name: /학교/ })).not.toBeInTheDocument()
  })
})

describe('OrganizationRegisterForm 단체 인증 단계', () => {
  it('메일 인증과 확인 자료가 있어야 심사 요청이 활성화되고, 입력한 단체 정보로 생성을 요청한다', async () => {
    const requestedInputs: CreateOrganizationInput[] = []
    server.use(
      graphqlApi.mutation<CreateOrganizationMutation, CreateOrganizationMutationVariables>(
        'CreateOrganization',
        ({ variables }) => {
          requestedInputs.push(variables.input)
          return HttpResponse.json({
            data: { createOrganization: { id: 'org-1', reviewStatus: 'PENDING' } },
          })
        },
      ),
    )
    const user = renderForm()
    await fillInfoStep(user)
    const submitButton = screen.getByRole('button', { name: '관리자 심사 요청하기' })

    await user.type(screen.getByRole('textbox', { name: /단체 공식 이메일/ }), 'uxux@gmail.com')
    await user.click(screen.getByRole('button', { name: '인증메일 받기' }))
    await user.type(
      await screen.findByRole('textbox', { name: /인증코드/ }),
      MOCK_ORGANIZATION_EMAIL_CODE,
    )
    await user.click(screen.getByRole('button', { name: '확인' }))
    expect(await screen.findByText('인증 완료')).toBeInTheDocument()
    expect(submitButton).toBeDisabled()

    await user.type(screen.getByRole('textbox', { name: /웹사이트 링크/ }), 'instagram.com/uxux')
    expect(submitButton).toBeEnabled()

    await user.click(submitButton)
    await vi.waitFor(() => expect(replace).toHaveBeenCalledWith('/organizations/pending'))
    expect(requestedInputs).toHaveLength(1)
    // 이동하는 동안 다시 눌러 단체가 하나 더 생기지 않도록 잠금
    expect(screen.getByRole('button', { name: '심사 요청하는 중' })).toBeDisabled()
    expect(requestedInputs[0]).toMatchObject({
      name: 'UXUX',
      type: 'CLUB',
      scope: 'UNION',
      schoolId: null,
      proofLink: 'https://instagram.com/uxux',
      email: 'uxux@gmail.com',
    })
  })

  it.each([
    ['EMAIL_NOT_VERIFIED', 'COMMON_400', '인증 시간이 지났어요. 다시 인증해 주세요.', true],
    ['EMAIL_ALREADY_USED', 'ORG_409', '이미 다른 단체가 쓰는 메일이에요.', false],
  ] as const)(
    '심사 요청이 %s로 거절되면 인증을 풀고 메일 칸에 안내한다',
    async (reason, code, message, canResend) => {
      server.use(
        graphqlApi.mutation<CreateOrganizationMutation, CreateOrganizationMutationVariables>(
          'CreateOrganization',
          () =>
            HttpResponse.json({
              errors: [{ message: '', extensions: { code, reason } }],
              data: null,
            }),
        ),
      )
      const user = renderForm()
      await fillInfoStep(user)
      await verifyEmail(user)
      await user.type(screen.getByRole('textbox', { name: /웹사이트 링크/ }), 'instagram.com/uxux')

      await user.click(screen.getByRole('button', { name: '관리자 심사 요청하기' }))

      const emailInput = screen.getByRole('textbox', { name: /단체 공식 이메일/ })
      expect(await screen.findByText(message)).toBeInTheDocument()
      expect(emailInput).toHaveAttribute('aria-invalid', 'true')
      expect(emailInput).toHaveFocus()
      expect(screen.queryByText('인증 완료')).not.toBeInTheDocument()
      expect(screen.queryByRole('textbox', { name: /인증코드/ })).not.toBeInTheDocument()
      expect(screen.getByRole('button', { name: '관리자 심사 요청하기' })).toBeDisabled()
      expect(screen.getByRole('button', { name: '다시 받기' })).toHaveProperty(
        'disabled',
        !canResend,
      )

      await user.type(emailInput, 'a')
      expect(screen.queryByText(message)).not.toBeInTheDocument()
    },
  )

  it('심사 요청이 이름 중복으로 거절되면 1단계로 돌아가 이름을 다시 확인하게 한다', async () => {
    server.use(
      graphqlApi.mutation<CreateOrganizationMutation, CreateOrganizationMutationVariables>(
        'CreateOrganization',
        () =>
          HttpResponse.json({
            errors: [{ message: '', extensions: { code: 'ORG_409', reason: 'NAME_DUPLICATED' } }],
            data: null,
          }),
      ),
    )
    const user = renderForm()
    await fillInfoStep(user)
    await verifyEmail(user)
    await user.type(screen.getByRole('textbox', { name: /웹사이트 링크/ }), 'instagram.com/uxux')

    await user.click(screen.getByRole('button', { name: '관리자 심사 요청하기' }))

    expect(await screen.findByText('이미 등록된 단체 이름이에요.')).toBeInTheDocument()
    const nameInput = screen.getByRole('textbox', { name: /단체 이름/ })
    expect(nameInput).toHaveAttribute('aria-invalid', 'true')
    expect(nameInput).toHaveFocus()
    expect(screen.getByRole('button', { name: '중복 확인' })).toBeDisabled()
    expect(screen.getByRole('button', { name: '다음' })).toBeDisabled()

    await user.type(nameInput, '2')
    expect(screen.queryByText('이미 등록된 단체 이름이에요.')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: '중복 확인' })).toBeEnabled()
  })

  it('다른 단체가 쓰는 메일이면 메일 칸에 안내하고, 메일을 고치기 전까지 다시 받지 않음', async () => {
    const user = renderForm()
    await fillInfoStep(user)
    const emailInput = screen.getByRole('textbox', { name: /단체 공식 이메일/ })

    await user.type(emailInput, TAKEN_ORGANIZATION_EMAIL)
    await user.click(screen.getByRole('button', { name: '인증메일 받기' }))

    expect(await screen.findByText('이미 다른 단체가 쓰는 메일이에요.')).toBeInTheDocument()
    expect(emailInput).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('button', { name: '인증메일 받기' })).toBeDisabled()

    await user.type(emailInput, '{Backspace}')
    expect(screen.queryByText('이미 다른 단체가 쓰는 메일이에요.')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: '인증메일 받기' })).toBeEnabled()
  })

  it('1분 안에 다시 받으면 잠시 후 다시 받으라고 안내한다', async () => {
    const user = renderForm()
    await fillInfoStep(user)

    await user.type(screen.getByRole('textbox', { name: /단체 공식 이메일/ }), 'uxux@gmail.com')
    await user.click(screen.getByRole('button', { name: '인증메일 받기' }))
    await screen.findByRole('textbox', { name: /인증코드/ })
    await user.click(screen.getByRole('button', { name: '다시 받기' }))

    expect(await screen.findByText('잠시 후 다시 받아 주세요')).toBeInTheDocument()
    expect(screen.queryByText('인증메일을 보내지 못했어요')).not.toBeInTheDocument()
  })

  it('인증코드가 틀리면 안내하고 인증되지 않는다', async () => {
    const user = renderForm()
    await fillInfoStep(user)

    await user.type(screen.getByRole('textbox', { name: /단체 공식 이메일/ }), 'uxux@gmail.com')
    await user.click(screen.getByRole('button', { name: '인증메일 받기' }))
    await user.type(await screen.findByRole('textbox', { name: /인증코드/ }), '000000')
    await user.click(screen.getByRole('button', { name: '확인' }))

    expect(
      await screen.findByText('인증코드가 맞지 않아요. 다시 확인해 주세요.'),
    ).toBeInTheDocument()
    expect(screen.queryByText('인증 완료')).not.toBeInTheDocument()
  })

  it('파일을 고르면 바로 올리고, 끝날 때까지 심사 요청을 막으며, 끌어놓기 영역은 그대로 둔다', async () => {
    const requestedInputs: CreateOrganizationInput[] = []
    server.use(
      graphqlApi.mutation<CreateOrganizationMutation, CreateOrganizationMutationVariables>(
        'CreateOrganization',
        ({ variables }) => {
          requestedInputs.push(variables.input)
          return HttpResponse.json({
            data: { createOrganization: { id: 'org-1', reviewStatus: 'PENDING' } },
          })
        },
      ),
    )
    const release = holdStorageUpload()
    const user = renderForm()
    await fillInfoStep(user)
    await verifyEmail(user)
    const submitButton = screen.getByRole('button', { name: '관리자 심사 요청하기' })

    await user.upload(getProofFileInput(), PROOF_PDF)
    expect(await screen.findByText('업로드 중...')).toBeInTheDocument()
    expect(submitButton).toBeDisabled()

    release()
    expect(await screen.findByText('1KB')).toBeInTheDocument()
    expect(screen.getByText('파일을 끌어다 놓거나 파일 선택')).toBeInTheDocument()
    expect(submitButton).toBeEnabled()

    await user.click(submitButton)
    await vi.waitFor(() => expect(requestedInputs).toHaveLength(1))
    expect(requestedInputs[0]?.proofFileKey).toBe('org_proof/mock-1.pdf')
  })

  it('올리는 중에 X를 누르면 업로드를 취소하고 줄을 지운다', async () => {
    holdStorageUpload()
    const user = renderForm()
    await fillInfoStep(user)

    await user.upload(getProofFileInput(), PROOF_PDF)
    await user.click(
      await screen.findByRole('button', { name: 'UXUX_동아리등록증.pdf 업로드 취소' }),
    )

    expect(screen.queryByText('UXUX_동아리등록증.pdf')).not.toBeInTheDocument()
    expect(screen.getByText('파일을 끌어다 놓거나 파일 선택')).toBeInTheDocument()
  })

  it('형식이 맞지 않으면 오류 줄을 보여 주고 올리지 않는다', async () => {
    const user = userEvent.setup({ applyAccept: false })
    renderForm()
    await fillInfoStep(user)

    await user.upload(getProofFileInput(), new File(['gif'], 'photo.gif', { type: 'image/gif' }))

    expect(screen.getByText('PDF, JPG, PNG 파일만 업로드 가능해요')).toBeInTheDocument()
    expect(screen.queryByText('업로드 중...')).not.toBeInTheDocument()
  })
})

// layout GNB의 다른 메뉴 대신 문서에 붙여 둔 앱 안 링크
function appendGnbLink(href: string) {
  const link = document.createElement('a')
  link.href = href
  link.textContent = '마이페이지'
  link.dataset.testid = 'gnb-link'
  document.body.append(link)
  return link
}

describe('OrganizationRegisterForm 작성 도중 이탈', () => {
  it('아무것도 입력하지 않았으면 묻지 않음', async () => {
    const user = renderForm()

    await user.click(appendGnbLink('/mypage'))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('입력한 뒤 다른 메뉴로 나가려 하면 확인, 계속 등록하면 그대로, 나가기면 운영진 시작으로', async () => {
    const user = renderForm()
    await user.type(screen.getByRole('textbox', { name: /단체 이름/ }), 'UXUX')
    const menuLink = appendGnbLink('/mypage')

    await user.click(menuLink)
    const dialog = await screen.findByRole('dialog', { name: '단체 등록을 그만둘까요?' })
    expect(dialog).toHaveTextContent('지금 나가면 입력한 단체 정보와 인증 내역이 사라져요.')

    await user.click(screen.getByRole('button', { name: '계속 등록하기' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: /단체 이름/ })).toHaveValue('UXUX')

    await user.click(menuLink)
    await user.click(await screen.findByRole('button', { name: '나가기' }))
    // 누른 메뉴가 아니라 운영진 시작으로
    expect(push).toHaveBeenCalledWith('/organizations/start')
  })

  it('입력한 뒤 브라우저 뒤로가기도 확인하고, 나가기면 운영진 시작으로', async () => {
    const user = renderForm()
    await user.click(screen.getByRole('radio', { name: '동아리' }))

    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate'))
    })
    await user.click(await screen.findByRole('button', { name: '나가기' }))

    expect(push).toHaveBeenCalledWith('/organizations/start')
  })
})

describe('OrganizationRegisterForm 반려 후 재등록', () => {
  const REJECTED_ORGANIZATION = {
    id: 'org-rejected',
    name: 'UXUX',
    type: 'CLUB',
    scope: 'UNION',
    email: 'uxux@gmail.com',
    reviewStatus: 'REJECTED',
    rejectReason: '동아리 등록증이 확인되지 않아요.',
    proofLink: null,
    proofFileUrl: 'https://files.test/organization-proof/UXUX_등록증.pdf',
    proofFileKey: 'org_proof/UXUX_등록증.pdf',
    createdAt: '2026-12-01T09:00:00Z',
    school: null,
  } satisfies ReviewOrganization

  it('반려 사유와 이전 입력을 채워 보여 주고, 고친 내용으로 그 단체를 다시 신청한다', async () => {
    const requests: ResubmitOrganizationMutationVariables[] = []
    server.use(
      graphqlApi.mutation<ResubmitOrganizationMutation, ResubmitOrganizationMutationVariables>(
        'ResubmitOrganization',
        ({ variables }) => {
          requests.push(variables)
          return HttpResponse.json({
            data: { resubmitOrganization: { id: String(variables.id), reviewStatus: 'PENDING' } },
          })
        },
      ),
    )
    const user = renderForm(REJECTED_ORGANIZATION)

    expect(screen.getByText('이전 심사에서 반려됐어요')).toBeInTheDocument()
    expect(screen.getByText('동아리 등록증이 확인되지 않아요.')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: /단체 이름/ })).toHaveValue('UXUX')
    expect(screen.getByText('사용 가능')).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: '동아리' })).toBeChecked()
    expect(screen.getByRole('radio', { name: '연합' })).toBeChecked()

    await user.click(screen.getByRole('button', { name: '다음' }))
    expect(screen.getByRole('textbox', { name: /단체 공식 이메일/ })).toHaveValue('uxux@gmail.com')
    expect(screen.getByText('인증 완료')).toBeInTheDocument()
    expect(screen.getByText('UXUX_등록증.pdf')).toBeInTheDocument()

    await user.type(screen.getByRole('textbox', { name: /웹사이트 링크/ }), 'instagram.com/uxux')
    await user.click(screen.getByRole('button', { name: '관리자 심사 요청하기' }))

    await vi.waitFor(() => expect(replace).toHaveBeenCalledWith('/organizations/pending'))
    expect(requests).toHaveLength(1)
    expect(requests[0]?.id).toBe('org-rejected')
    expect(requests[0]?.input).toMatchObject({
      name: 'UXUX',
      email: 'uxux@gmail.com',
      proofLink: 'https://instagram.com/uxux',
      proofFileKey: 'org_proof/UXUX_등록증.pdf',
    })
    expect(requests[0]?.input).not.toHaveProperty('noTeam')
  })

  it('이미 다시 신청된 단체면 심사 대기 화면으로 보낸다', async () => {
    server.use(
      graphqlApi.mutation<ResubmitOrganizationMutation, ResubmitOrganizationMutationVariables>(
        'ResubmitOrganization',
        () =>
          HttpResponse.json({
            errors: [{ message: '', extensions: { code: 'ORG_409', reason: 'NOT_REJECTED' } }],
            data: null,
          }),
      ),
    )
    const user = renderForm(REJECTED_ORGANIZATION)

    await user.click(screen.getByRole('button', { name: '다음' }))
    await user.click(screen.getByRole('button', { name: '관리자 심사 요청하기' }))

    await vi.waitFor(() => expect(replace).toHaveBeenCalledWith('/organizations/pending'))
  })
})
