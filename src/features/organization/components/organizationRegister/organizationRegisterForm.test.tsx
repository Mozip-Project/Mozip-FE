import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  MOCK_ORGANIZATION_EMAIL_CODE,
  resetOrganizationRegister,
  TAKEN_ORGANIZATION_NAME,
} from '@/features/organization/mocks/organizationRegisterHandlers'
import type {
  CreateOrganizationInput,
  CreateOrganizationMutation,
  CreateOrganizationMutationVariables,
  RegisterOrganizationSchoolQuery,
  RegisterOrganizationSchoolQueryVariables,
} from '@/gql/graphql'
import { graphqlApi } from '@/mocks/graphqlApi'
import { server } from '@/mocks/server'
import { ToastProvider } from '@/providers/toastProvider'
import { OrganizationRegisterForm } from './organizationRegisterForm'

const SCHOOL = { id: '1', name: '모집대학교' }

beforeAll(() => {
  vi.stubEnv('NEXT_PUBLIC_GRAPHQL_ENDPOINT', 'https://api.test/graphql')
})

beforeEach(() => {
  server.use(
    graphqlApi.query<RegisterOrganizationSchoolQuery, RegisterOrganizationSchoolQueryVariables>(
      'RegisterOrganizationSchool',
      () => HttpResponse.json({ data: { me: { school: SCHOOL } } }),
    ),
  )
})

afterEach(() => {
  resetOrganizationRegister()
})

afterAll(() => {
  vi.unstubAllEnvs()
})

function renderForm() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <OrganizationRegisterForm />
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
    await vi.waitFor(() => expect(requestedInputs).toHaveLength(1))
    expect(requestedInputs[0]).toMatchObject({
      name: 'UXUX',
      type: 'CLUB',
      scope: 'UNION',
      schoolId: null,
      proofLink: 'https://instagram.com/uxux',
    })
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
})
