import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  MOCK_ORGANIZATION_EMAIL_CODE,
  resetOrganizationRegister,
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

async function fillInfoStep(user: UserEvent) {
  await user.type(screen.getByRole('textbox', { name: /단체 이름/ }), 'UXUX')
  await user.click(screen.getByRole('radio', { name: '동아리' }))
  await user.click(screen.getByRole('radio', { name: '연합' }))
  await user.click(screen.getByRole('button', { name: '다음' }))
}

describe('OrganizationRegisterForm 단체 정보 단계', () => {
  it('이름·유형·범위를 모두 채워야 다음 버튼이 활성화된다', async () => {
    const user = renderForm()
    const nextButton = screen.getByRole('button', { name: '다음' })

    await user.type(screen.getByRole('textbox', { name: /단체 이름/ }), 'UXUX')
    await user.click(screen.getByRole('radio', { name: '학회' }))
    expect(nextButton).toBeDisabled()

    await user.click(screen.getByRole('radio', { name: '연합' }))
    expect(nextButton).toBeEnabled()

    await user.clear(screen.getByRole('textbox', { name: /단체 이름/ }))
    await user.type(screen.getByRole('textbox', { name: /단체 이름/ }), '   ')
    expect(nextButton).toBeDisabled()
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
