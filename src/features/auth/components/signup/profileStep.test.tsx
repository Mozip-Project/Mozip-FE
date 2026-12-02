import { zodResolver } from '@hookform/resolvers/zod'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { useForm } from 'react-hook-form'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { useSignup } from '@/features/auth/hooks/useSignup'
import { signupSchema } from '@/features/auth/schemas/signupSchema'
import type { SignupValues } from '@/features/auth/types'
import { server } from '@/mocks/server'
import { ToastProvider } from '@/providers/toastProvider'
import { ProfileStep } from './profileStep'

const VALID_PASSWORD = 'mozip123!'

// 1·2단계를 마친 상태
const DEFAULT_VALUES = {
  phone: '010-9876-5432',
  verificationCode: '',
  verifiedPhone: '010-9876-5432',
  isServiceTermsAgreed: true,
  isPrivacyTermsAgreed: true,
  isMarketingAgreed: false,
  schoolQuery: '성균관대학교',
  school: { id: '97', name: '성균관대학교', emailDomain: 'g.skku.edu' },
  schoolEmail: 'mozip@g.skku.edu',
  schoolEmailCode: '',
  verifiedSchoolEmail: 'mozip@g.skku.edu',
  profileImage: null,
  name: '',
  password: '',
  passwordConfirm: '',
} satisfies SignupValues

const onSchoolVerificationExpired = vi.fn()

// signupForm과 같은 폼 설정
function ProfileStepHarness() {
  const { control, trigger, handleSubmit } = useForm<SignupValues>({
    mode: 'onBlur',
    resolver: zodResolver(signupSchema),
    defaultValues: DEFAULT_VALUES,
  })
  const { submitSignup, isSigningUp } = useSignup({ onSchoolVerificationExpired })

  return (
    <ProfileStep
      control={control}
      trigger={trigger}
      isSubmitting={isSigningUp}
      onSubmit={(event) => void handleSubmit(submitSignup)(event)}
    />
  )
}

function renderProfileStep() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })

  render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <ProfileStepHarness />
      </ToastProvider>
    </QueryClientProvider>,
  )
}

// jsdom은 페이지 이동 미지원이라 assign만 대체
function stubLocationAssign() {
  const assign = vi.fn()
  vi.stubGlobal('location', { ...window.location, assign })
  return assign
}

async function fillValidForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/이름/), '김모집')
  await user.type(screen.getByLabelText(/^비밀번호\s?\*?$/), VALID_PASSWORD)
  await user.type(screen.getByLabelText(/비밀번호 확인/), VALID_PASSWORD)
  await user.tab()
}

beforeAll(() => {
  vi.stubEnv('NEXT_PUBLIC_GRAPHQL_ENDPOINT', 'https://api.test/graphql')
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  onSchoolVerificationExpired.mockClear()
})

afterAll(() => {
  vi.unstubAllEnvs()
})

describe('ProfileStep 기본정보 입력', () => {
  it('포커스가 빠질 때 비밀번호 규칙·일치 여부 검사', async () => {
    const user = userEvent.setup()
    renderProfileStep()
    const password = screen.getByLabelText(/^비밀번호\s?\*?$/)

    expect(screen.getByText('영문, 숫자, 특수문자 포함 8자 이상')).toBeInTheDocument()
    await user.type(password, 'mozip123')
    await user.tab()
    expect(
      await screen.findByText('영문, 숫자, 특수문자를 모두 포함해 8자 이상 입력해 주세요.'),
    ).toBeInTheDocument()
    expect(password).toHaveAttribute('aria-invalid', 'true')

    await user.clear(password)
    await user.type(password, VALID_PASSWORD)
    await user.type(screen.getByLabelText(/비밀번호 확인/), 'mozip123?')
    await user.tab()
    expect(await screen.findByText('비밀번호가 일치하지 않아요.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '가입하기' })).toBeDisabled()
  })

  it('확인 칸까지 맞게 입력하면 포커스를 빼지 않아도 가입하기 활성', async () => {
    const user = userEvent.setup()
    renderProfileStep()
    const submitButton = screen.getByRole('button', { name: '가입하기' })

    await user.type(screen.getByLabelText(/이름/), '김모집')
    const password = screen.getByLabelText(/^비밀번호\s?\*?$/)
    const ruleText = '영문, 숫자, 특수문자 포함 8자 이상'
    await user.type(password, VALID_PASSWORD.slice(0, -1))
    expect(screen.getByText(ruleText)).toHaveAttribute('data-slot', 'text-field-helper')
    await user.type(password, VALID_PASSWORD.slice(-1))
    // 조건을 채우면 기본 안내 대신 체크 문구로 바뀌어 입력칸과 연결
    expect(screen.getByText(ruleText)).not.toHaveAttribute('data-slot', 'text-field-helper')
    expect(password).toHaveAccessibleDescription(ruleText)

    const confirm = screen.getByLabelText(/비밀번호 확인/)
    await user.type(confirm, VALID_PASSWORD.slice(0, -1))
    expect(screen.queryByText('비밀번호가 일치해요')).not.toBeInTheDocument()
    expect(submitButton).toBeDisabled()

    await user.type(confirm, VALID_PASSWORD.slice(-1))
    expect(confirm).toHaveFocus()
    expect(confirm).toHaveAccessibleDescription('비밀번호가 일치해요')
    expect(submitButton).toBeEnabled()
  })

  it('사진은 JPG·PNG 5MB 이하만, 아니면 안내', async () => {
    const user = userEvent.setup({ applyAccept: false })
    renderProfileStep()

    await user.upload(
      screen.getByLabelText('이미지 업로드'),
      new File(['gif'], 'photo.gif', { type: 'image/gif' }),
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      '5MB 이하의 JPG · PNG 파일만 올릴 수 있어요.',
    )
    expect(screen.queryByText('JPG · PNG · 최대 5MB')).not.toBeInTheDocument()
  })

  it('서버 제한(5MB)을 넘는 사진은 고르지 않고 안내', async () => {
    const user = userEvent.setup()
    renderProfileStep()
    const oversizedPhoto = new File(['png'], 'photo.png', { type: 'image/png' })
    Object.defineProperty(oversizedPhoto, 'size', { value: 5 * 1024 * 1024 + 1 })

    await user.upload(screen.getByLabelText('이미지 업로드'), oversizedPhoto)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      '5MB 이하의 JPG · PNG 파일만 올릴 수 있어요.',
    )
  })

  it('사진을 고르면 가입 전에 로그인 없이 올리고, 받은 fileKey를 profileImageUrl로 보냄', async () => {
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:photo')
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    let presignedBody: unknown
    let signupBody: unknown
    server.use(
      http.post('*/api/files/presigned-url/signup-profile-image', async ({ request }) => {
        presignedBody = await request.json()
        return HttpResponse.json({
          success: true,
          code: 'OK',
          data: {
            uploadUrl: 'https://upload.test/profile-image/photo.png',
            fileKey: 'profile-image/2026/12/photo.png',
            fileUrl: 'https://upload.test/profile-image/photo.png',
          },
        })
      }),
      http.put('https://upload.test/*', () => new HttpResponse(null, { status: 200 })),
      http.post('*/auth/signup', async ({ request }) => {
        signupBody = await request.json()
        return HttpResponse.json({ success: true, code: 'OK', data: { userId: 1 } })
      }),
      http.post('*/auth/login', () => HttpResponse.json({ success: true, code: 'OK', data: {} })),
    )
    const assign = stubLocationAssign()
    const user = userEvent.setup()
    renderProfileStep()

    await user.upload(
      screen.getByLabelText('이미지 업로드'),
      new File(['png'], 'photo.png', { type: 'image/png' }),
    )
    await fillValidForm(user)
    await user.click(screen.getByRole('button', { name: '가입하기' }))

    await waitFor(() => expect(assign).toHaveBeenCalledWith('/signup/welcome'))
    expect(presignedBody).toEqual({ fileName: 'photo.png', contentType: 'image/png', size: 3 })
    expect(signupBody).toMatchObject({ profileImageUrl: 'profile-image/2026/12/photo.png' })
  })

  it('사진 업로드가 실패하면 가입하지 않고 안내', async () => {
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:photo')
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    const signupRequest = vi.fn()
    server.use(
      http.post('*/api/files/presigned-url/signup-profile-image', () =>
        HttpResponse.json(
          { success: false, code: 'FILE_413', message: '허용 용량을 초과했어요.', data: null },
          { status: 413 },
        ),
      ),
      http.post('*/auth/signup', () => {
        signupRequest()
        return HttpResponse.json({ success: true, code: 'OK', data: { userId: 1 } })
      }),
    )
    const user = userEvent.setup()
    renderProfileStep()

    await user.upload(
      screen.getByLabelText('이미지 업로드'),
      new File(['png'], 'photo.png', { type: 'image/png' }),
    )
    await fillValidForm(user)
    await user.click(screen.getByRole('button', { name: '가입하기' }))

    expect(await screen.findByText('프로필 사진을 올리지 못했어요')).toBeInTheDocument()
    expect(signupRequest).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: '가입하기' })).toBeEnabled()
  })

  it('가입 후 로그인하고 환영 화면으로 이동, 마케팅 동의는 항상 보냄', async () => {
    let signupBody: unknown
    server.use(
      http.post('*/auth/signup', async ({ request }) => {
        signupBody = await request.json()
        return HttpResponse.json({ success: true, code: 'OK', data: { userId: 1 } })
      }),
      http.post('*/auth/login', () => HttpResponse.json({ success: true, code: 'OK', data: {} })),
    )
    const assign = stubLocationAssign()
    const user = userEvent.setup()
    renderProfileStep()

    await fillValidForm(user)
    await user.click(screen.getByRole('button', { name: '가입하기' }))

    await waitFor(() => expect(assign).toHaveBeenCalledWith('/signup/welcome'))
    expect(signupBody).toEqual({
      phone: '01098765432',
      password: VALID_PASSWORD,
      name: '김모집',
      termsAgreed: true,
      marketingAgreed: false,
      schoolEmail: 'mozip@g.skku.edu',
    })
  })

  it('가입이 거절되면 서버 안내 토스트, 이동하지 않음', async () => {
    server.use(
      http.post('*/auth/signup', () =>
        HttpResponse.json(
          {
            success: false,
            code: 'USER_001',
            message: '이미 가입된 휴대폰 번호입니다.',
            data: null,
          },
          { status: 409 },
        ),
      ),
    )
    const assign = stubLocationAssign()
    const user = userEvent.setup()
    renderProfileStep()

    await fillValidForm(user)
    await user.click(screen.getByRole('button', { name: '가입하기' }))

    expect(await screen.findByText('가입하지 못했어요')).toBeInTheDocument()
    expect(screen.getByText('이미 가입된 휴대폰 번호입니다.')).toBeInTheDocument()
    expect(assign).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: '가입하기' })).toBeEnabled()
  })

  it('학교 메일 인증 시간이 지나 거절되면 학교 인증만 풀고 다시 인증 안내', async () => {
    server.use(
      http.post('*/auth/signup', () =>
        HttpResponse.json(
          {
            success: false,
            code: 'SCHOOL_400',
            reason: 'EMAIL_NOT_VERIFIED',
            message: '인증번호가 올바르지 않습니다.',
            data: null,
          },
          { status: 400 },
        ),
      ),
    )
    const assign = stubLocationAssign()
    const user = userEvent.setup()
    renderProfileStep()

    await fillValidForm(user)
    await user.click(screen.getByRole('button', { name: '가입하기' }))

    expect(await screen.findByText('학교 메일 인증 시간이 지났어요')).toBeInTheDocument()
    expect(onSchoolVerificationExpired).toHaveBeenCalledOnce()
    expect(assign).not.toHaveBeenCalled()
  })
})
