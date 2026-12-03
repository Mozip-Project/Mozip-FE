import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, HttpResponse } from 'msw'
import { useForm } from 'react-hook-form'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { SignupValues } from '@/features/auth/types'
import type {
  RequestSchoolEmailVerificationMutation,
  RequestSchoolEmailVerificationMutationVariables,
  SchoolEmailVerificationStatus,
  SchoolEmailVerificationStatusQuery,
  SchoolEmailVerificationStatusQueryVariables,
  SchoolsQuery,
  SchoolsQueryVariables,
  VerifySchoolEmailMutation,
  VerifySchoolEmailMutationVariables,
} from '@/gql/graphql'
import { graphqlApi } from '@/mocks/graphqlApi'
import { server } from '@/mocks/server'
import { ToastProvider } from '@/providers/toastProvider'
import { SchoolStep } from './schoolStep'

const SCHOOL = { id: '97', name: '성균관대학교', emailDomain: 'g.skku.edu' }
const VALID_CODE = '123456'
const SLOW_SEARCH_MS = 600
const TAKEN_EMAIL = 'taken@g.skku.edu'

const DEFAULT_VALUES = {
  phone: '010-9876-5432',
  verificationCode: '',
  verifiedPhone: '010-9876-5432',
  isServiceTermsAgreed: true,
  isPrivacyTermsAgreed: true,
  isMarketingAgreed: false,
  schoolQuery: '',
  school: null,
  schoolEmail: '',
  schoolEmailCode: '',
  verifiedSchoolEmail: null,
  profileImage: null,
  name: '',
  password: '',
  passwordConfirm: '',
} satisfies SignupValues

// 학교 API는 실서버로 보내므로 테스트에서만 쓰는 응답
function useSchoolHandlers({ status = 'SENT' }: { status?: SchoolEmailVerificationStatus } = {}) {
  server.use(
    graphqlApi.query<SchoolsQuery, SchoolsQueryVariables>('Schools', ({ variables }) =>
      HttpResponse.json({
        data: { schools: SCHOOL.name.includes(variables.keyword ?? '') ? [SCHOOL] : [] },
      }),
    ),
    graphqlApi.mutation<
      RequestSchoolEmailVerificationMutation,
      RequestSchoolEmailVerificationMutationVariables
    >('RequestSchoolEmailVerification', ({ variables }) => {
      if (variables.email === TAKEN_EMAIL) {
        return HttpResponse.json({
          errors: [
            {
              message: '이미 인증에 쓰인 메일입니다.',
              extensions: { code: 'SCHOOL_409', reason: 'EMAIL_ALREADY_VERIFIED' },
            },
          ],
          data: null,
        })
      }
      return HttpResponse.json({ data: { requestSchoolEmailVerification: true } })
    }),
    graphqlApi.query<
      SchoolEmailVerificationStatusQuery,
      SchoolEmailVerificationStatusQueryVariables
    >('SchoolEmailVerificationStatus', () =>
      HttpResponse.json({ data: { schoolEmailVerificationStatus: status } }),
    ),
    graphqlApi.mutation<VerifySchoolEmailMutation, VerifySchoolEmailMutationVariables>(
      'VerifySchoolEmail',
      ({ variables }) =>
        HttpResponse.json({ data: { verifySchoolEmail: variables.code === VALID_CODE } }),
    ),
  )
}

function SchoolStepHarness() {
  const { control } = useForm<SignupValues>({ defaultValues: DEFAULT_VALUES })
  return <SchoolStep control={control} onNext={() => {}} />
}

function renderSchoolStep() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })

  render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <SchoolStepHarness />
      </ToastProvider>
    </QueryClientProvider>,
  )
}

async function selectSchool(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByRole('combobox', { name: /학교/ }), '성균관')
  await user.click(await screen.findByRole('option', { name: SCHOOL.name }))
}

function getEmailInput() {
  return screen.getByLabelText(/대학교 이메일/)
}

beforeAll(() => {
  vi.stubEnv('NEXT_PUBLIC_GRAPHQL_ENDPOINT', 'https://api.test/graphql')
})

beforeEach(() => {
  useSchoolHandlers()
})

afterAll(() => {
  vi.unstubAllEnvs()
})

describe('SchoolStep 학교 메일 인증', () => {
  it('방향키로 고른 뒤 새 검색 결과가 짧게 오면 선택 위치를 비움', async () => {
    const seoulSchool = { id: '1', name: '서울대학교', emailDomain: 'example.ac.kr' }
    const seoulSchools = [
      seoulSchool,
      { id: '2', name: '서울시립대학교', emailDomain: 'example.ac.kr' },
      { id: '3', name: '서강대학교', emailDomain: 'example.ac.kr' },
    ]
    server.use(
      graphqlApi.query<SchoolsQuery, SchoolsQueryVariables>('Schools', async ({ variables }) => {
        // 두 번째 검색어 결과는 방향키를 누를 시간을 두고 늦게 응답
        if (variables.keyword === '서울') {
          await delay(SLOW_SEARCH_MS)
          return HttpResponse.json({ data: { schools: [seoulSchool] } })
        }
        return HttpResponse.json({ data: { schools: seoulSchools } })
      }),
    )
    const user = userEvent.setup()
    renderSchoolStep()
    const combobox = screen.getByRole('combobox', { name: /학교/ })

    await user.type(combobox, '서')
    await screen.findByRole('option', { name: '서강대학교' })
    // 이전 결과 중 '서울'을 포함한 두 개가 보이는 동안 두 번째까지 이동
    await user.type(combobox, '울')
    await user.keyboard('{ArrowDown}{ArrowDown}')
    expect(combobox).toHaveAttribute('aria-activedescendant')

    await waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(1))
    expect(combobox).not.toHaveAttribute('aria-activedescendant')
    await user.keyboard('{Enter}')
    expect(screen.queryByLabelText(/대학교 이메일/)).not.toBeInTheDocument()
  })

  it('학교를 고르면 그 학교 도메인 안내와 함께 이메일 칸 표시', async () => {
    const user = userEvent.setup()
    renderSchoolStep()

    expect(screen.queryByLabelText(/대학교 이메일/)).not.toBeInTheDocument()
    await selectSchool(user)

    expect(getEmailInput()).toHaveAttribute('placeholder', '아이디@g.skku.edu')
    expect(screen.getByRole('button', { name: '인증메일 받기' })).toBeDisabled()
  })

  it('검색 결과가 없으면 직접 입력, 메일 주소 전체 입력 안내', async () => {
    const user = userEvent.setup()
    renderSchoolStep()

    await user.type(screen.getByRole('combobox', { name: /학교/ }), '모집대학교')
    expect(await screen.findByText('검색 결과가 없어요')).toBeInTheDocument()
    await user.click(screen.getByRole('option', { name: "'모집대학교' 직접 입력하기" }))

    expect(getEmailInput()).toHaveAttribute('placeholder', '학교 이메일 주소 전체를 입력해 주세요')
  })

  it('칸에 들어가면 도메인이 채워지고 그 앞에 아이디 입력, 아이디 없이 나가면 비움', async () => {
    const user = userEvent.setup()
    renderSchoolStep()
    await selectSchool(user)
    const emailInput = getEmailInput()

    await user.click(emailInput)
    expect(emailInput).toHaveValue('@g.skku.edu')

    await user.tab()
    expect(emailInput).toHaveValue('')

    await user.type(emailInput, 'mozip')
    expect(emailInput).toHaveValue('mozip@g.skku.edu')
    expect(screen.getByRole('button', { name: '인증메일 받기' })).toBeEnabled()
  })

  it('채워진 도메인 앞에 주소 전체를 입력해도 도메인이 두 번 붙지 않음', async () => {
    const user = userEvent.setup()
    renderSchoolStep()
    await selectSchool(user)
    const emailInput = getEmailInput()

    await user.type(emailInput, 'mozip@g.skku.edu')
    expect(emailInput).toHaveValue('mozip@g.skku.edu')
  })

  it('도메인 앞부분까지 입력해도 Tab으로 나머지 입력, Backspace는 아이디만 남김', async () => {
    const user = userEvent.setup()
    renderSchoolStep()
    await selectSchool(user)
    const emailInput = getEmailInput()

    await user.type(emailInput, 'mozip@g.s')
    expect(screen.getByText('kku.edu')).toBeInTheDocument()

    await user.keyboard('{Tab}')
    expect(emailInput).toHaveValue('mozip@g.skku.edu')

    await user.keyboard('{Backspace}')
    expect(emailInput).toHaveValue('mozip')
  })

  it('학교 도메인과 다른 메일이면 인증메일 받기 비활성', async () => {
    const user = userEvent.setup()
    renderSchoolStep()
    await selectSchool(user)

    await user.type(getEmailInput(), 'mozip@gmail.com')
    expect(screen.getByRole('button', { name: '인증메일 받기' })).toBeDisabled()
  })

  it('코드가 틀리면 안내, 맞으면 인증 완료 뒤 메일 수정 불가·다음 활성', async () => {
    const user = userEvent.setup()
    renderSchoolStep()
    await selectSchool(user)
    await user.type(getEmailInput(), 'mozip@g.skku.edu')
    await user.click(screen.getByRole('button', { name: '인증메일 받기' }))

    expect(await screen.findByRole('button', { name: '다시 받기' })).toBeEnabled()
    const codeInput = screen.getByLabelText(/인증코드/)
    expect(screen.getAllByText('메일이 오지 않았다면 스팸함을 확인해 주세요')).not.toHaveLength(0)

    await user.type(codeInput, '000000')
    await user.click(screen.getByRole('button', { name: '확인' }))
    expect(
      await screen.findByText('인증코드가 맞지 않아요. 다시 확인해 주세요'),
    ).toBeInTheDocument()
    expect(codeInput).toHaveAttribute('aria-invalid', 'true')

    await user.clear(codeInput)
    await user.type(codeInput, VALID_CODE)
    await user.click(screen.getByRole('button', { name: '확인' }))

    expect(await screen.findByText('인증 완료')).toBeInTheDocument()
    expect(getEmailInput()).toHaveAttribute('readonly')
    expect(screen.getByRole('combobox', { name: /학교/ })).toHaveAttribute('readonly')
    expect(screen.getByRole('button', { name: '다음' })).toBeEnabled()
  })

  it('인증을 마치면 Backspace로 메일이 바뀌지 않음', async () => {
    const user = userEvent.setup()
    renderSchoolStep()
    await selectSchool(user)
    const emailInput = getEmailInput()

    await user.type(emailInput, 'mozip')
    await user.click(screen.getByRole('button', { name: '인증메일 받기' }))
    await user.type(await screen.findByLabelText(/인증코드/), VALID_CODE)
    await user.click(screen.getByRole('button', { name: '확인' }))
    await screen.findByText('인증 완료')

    // 인증 완료 표시가 붙으며 칸이 다시 그려져 새로 찾고, 클릭 없이 키보드로 다시 들어온 경우
    const verifiedEmailInput = getEmailInput()
    act(() => verifiedEmailInput.focus())
    await user.keyboard('{Backspace}')
    expect(verifiedEmailInput).toHaveValue('mozip@g.skku.edu')
  })

  it('다른 계정에서 인증한 메일이면 오류, 다시 받을 수 없음', async () => {
    const user = userEvent.setup()
    renderSchoolStep()
    await selectSchool(user)
    await user.type(getEmailInput(), TAKEN_EMAIL)
    await user.click(screen.getByRole('button', { name: '인증메일 받기' }))

    expect(await screen.findByText('이미 다른 계정에서 인증한 메일이에요')).toBeInTheDocument()
    expect(getEmailInput()).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('button', { name: '인증메일 받기' })).toBeDisabled()
  })

  it('발송 요청이 실패하면 안내 토스트, 다시 누를 수 있음', async () => {
    server.use(
      graphqlApi.mutation('RequestSchoolEmailVerification', () =>
        HttpResponse.json({
          errors: [{ message: '메일 발송 실패', extensions: { code: 'MAIL_503' } }],
          data: null,
        }),
      ),
    )
    const user = userEvent.setup()
    renderSchoolStep()
    await selectSchool(user)
    await user.type(getEmailInput(), 'mozip@g.skku.edu')
    await user.click(screen.getByRole('button', { name: '인증메일 받기' }))

    expect(await screen.findByText('인증메일을 보내지 못했어요')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '인증메일 받기' })).toBeEnabled()
  })

  it('접수 뒤 실제 발송이 실패하면 안내 토스트, 인증코드 칸 숨김', async () => {
    useSchoolHandlers({ status: 'FAILED' })
    const user = userEvent.setup()
    renderSchoolStep()
    await selectSchool(user)
    await user.type(getEmailInput(), 'mozip@g.skku.edu')
    await user.click(screen.getByRole('button', { name: '인증메일 받기' }))

    expect(await screen.findByText('인증메일을 보내지 못했어요')).toBeInTheDocument()
    expect(screen.queryByLabelText(/인증코드/)).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: '인증메일 받기' })).toBeEnabled()
  })
})
