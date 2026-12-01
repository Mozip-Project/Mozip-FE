import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type {
  RegisterOrganizationSchoolQuery,
  RegisterOrganizationSchoolQueryVariables,
} from '@/gql/graphql'
import { graphqlApi } from '@/mocks/graphqlApi'
import { server } from '@/mocks/server'
import { OrganizationRegisterForm } from './organizationRegisterForm'

beforeAll(() => {
  vi.stubEnv('NEXT_PUBLIC_GRAPHQL_ENDPOINT', 'https://api.test/graphql')
})

afterAll(() => {
  vi.unstubAllEnvs()
})

function renderForm() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={queryClient}>
      <OrganizationRegisterForm />
    </QueryClientProvider>,
  )
  return userEvent.setup()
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
    server.use(
      graphqlApi.query<RegisterOrganizationSchoolQuery, RegisterOrganizationSchoolQueryVariables>(
        'RegisterOrganizationSchool',
        () => HttpResponse.json({ data: { me: { school: { id: '1', name: '모집대학교' } } } }),
      ),
    )
    const user = renderForm()

    await user.click(screen.getByRole('radio', { name: '교내' }))
    const schoolField = await screen.findByDisplayValue('모집대학교')
    expect(schoolField).toBeDisabled()

    await user.click(screen.getByRole('radio', { name: '연합' }))
    expect(screen.queryByRole('textbox', { name: /학교/ })).not.toBeInTheDocument()
  })
})
