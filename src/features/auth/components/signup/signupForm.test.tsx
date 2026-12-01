import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { Activity } from 'react'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  MOCK_PHONE_VERIFICATION_CODE,
  signupPhoneHandlers,
} from '@/features/auth/mocks/signupPhoneHandlers'
import { graphqlApi } from '@/mocks/graphqlApi'
import { server } from '@/mocks/server'
import { ToastProvider } from '@/providers/toastProvider'
import { SignupForm } from './signupForm'

const push = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
}))

const NEW_PHONE = '01098765432'
// 개발 서버 개발용 회원 번호
const REGISTERED_PHONE = '01000000001'
const VERIFICATION_DURATION_MS = 300_000

// Cache Components가 화면 이동 시 이전 화면을 숨기는 방식(Activity) 재현
function renderSignupForm(mode: 'visible' | 'hidden' = 'visible') {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })

  function renderTree(activityMode: 'visible' | 'hidden') {
    return (
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <Activity mode={activityMode}>
            <SignupForm />
          </Activity>
        </ToastProvider>
      </QueryClientProvider>
    )
  }

  const { rerender } = render(renderTree(mode))
  return {
    setActivityMode: (activityMode: 'visible' | 'hidden') => rerender(renderTree(activityMode)),
  }
}

async function sendCode(user: ReturnType<typeof userEvent.setup>, phone: string) {
  await user.type(screen.getByLabelText(/휴대폰 번호/), phone)
  await user.click(screen.getByRole('button', { name: '인증번호 받기' }))
}

beforeAll(() => {
  vi.stubEnv('NEXT_PUBLIC_GRAPHQL_ENDPOINT', 'https://api.test/graphql')
})

beforeEach(() => {
  server.use(...signupPhoneHandlers)
})

afterEach(() => {
  vi.useRealTimers()
  push.mockClear()
  document.querySelectorAll('[data-testid="gnb-link"]').forEach((link) => link.remove())
})

afterAll(() => {
  vi.unstubAllEnvs()
})

describe('SignupForm 휴대폰 인증 단계', () => {
  it('인증번호를 보내는 동안 번호를 고칠 수 없음', async () => {
    let releaseRequest = () => {}
    server.use(
      graphqlApi.mutation('RequestPhoneVerification', async () => {
        await new Promise<void>((resolve) => {
          releaseRequest = resolve
        })
        return HttpResponse.json({ data: { requestPhoneVerification: true } })
      }),
    )
    const user = userEvent.setup()
    renderSignupForm()
    const phoneInput = screen.getByLabelText(/휴대폰 번호/)

    await sendCode(user, NEW_PHONE)
    await waitFor(() => expect(phoneInput).toHaveAttribute('readonly'))

    act(() => releaseRequest())
    expect(await screen.findByRole('button', { name: '다시 받기' })).toBeEnabled()
    expect(phoneInput).not.toHaveAttribute('readonly')
  })

  it('번호를 입력해야 인증번호 받기가 활성', async () => {
    const user = userEvent.setup()
    renderSignupForm()
    const sendButton = screen.getByRole('button', { name: '인증번호 받기' })

    expect(sendButton).toBeDisabled()
    await user.type(screen.getByLabelText(/휴대폰 번호/), NEW_PHONE)
    expect(sendButton).toBeEnabled()
  })

  it('인증 후 번호는 고칠 수 없고, 필수 약관까지 동의하면 다음 활성', async () => {
    const user = userEvent.setup()
    renderSignupForm()

    await sendCode(user, NEW_PHONE)
    expect(await screen.findByRole('button', { name: '다시 받기' })).toBeEnabled()
    expect(screen.getByRole('status')).toHaveTextContent('인증번호를 보냈어요.')

    const confirmButton = screen.getByRole('button', { name: '확인' })
    expect(confirmButton).toBeDisabled()
    await user.type(screen.getByLabelText(/인증번호/), MOCK_PHONE_VERIFICATION_CODE)
    await user.click(confirmButton)

    expect(await screen.findByText('인증 완료')).toBeInTheDocument()
    expect(screen.getByLabelText(/휴대폰 번호/)).toHaveAttribute('readonly')
    expect(screen.queryByRole('button', { name: '다시 받기' })).not.toBeInTheDocument()

    const nextButton = screen.getByRole('button', { name: '다음' })
    expect(nextButton).toBeDisabled()
    await user.click(screen.getByRole('checkbox', { name: '[필수] 서비스 이용약관' }))
    await user.click(screen.getByRole('checkbox', { name: '[필수] 개인정보 수집 · 이용' }))
    expect(nextButton).toBeEnabled()
  })

  it('인증번호가 틀리면 안내하고 인증되지 않음, 고쳐 입력하면 안내 해제', async () => {
    const user = userEvent.setup()
    renderSignupForm()

    await sendCode(user, NEW_PHONE)
    const codeInput = await screen.findByLabelText(/인증번호/)
    await user.type(codeInput, '000000')
    await user.click(screen.getByRole('button', { name: '확인' }))

    expect(
      await screen.findByText('인증번호가 맞지 않아요. 다시 확인해 주세요.'),
    ).toBeInTheDocument()
    expect(codeInput).toHaveAttribute('aria-invalid', 'true')
    expect(screen.queryByText('인증 완료')).not.toBeInTheDocument()

    await user.type(codeInput, '{Backspace}')
    expect(codeInput).toHaveAttribute('aria-invalid', 'false')
  })

  it('입력 시간이 지나면 확인을 막고 다시 받기 안내', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    renderSignupForm()

    await sendCode(user, NEW_PHONE)
    await user.type(await screen.findByLabelText(/인증번호/), MOCK_PHONE_VERIFICATION_CODE)
    act(() => {
      vi.advanceTimersByTime(VERIFICATION_DURATION_MS)
    })

    expect(
      await screen.findByText('입력 시간이 지났어요. 인증번호를 다시 받아 주세요.'),
    ).toBeInTheDocument()
    expect(screen.getByLabelText(/인증번호/)).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('button', { name: '확인' })).toBeDisabled()
    expect(screen.getByRole('button', { name: '다시 받기' })).toBeEnabled()
  })

  it('가입된 번호면 팝업, 계정 찾기는 닫고 준비 중 안내', async () => {
    const user = userEvent.setup()
    renderSignupForm()

    await sendCode(user, REGISTERED_PHONE)
    const dialog = await screen.findByRole('dialog', { name: '이미 가입된 번호예요' })
    expect(dialog).toHaveTextContent('010-0000-0001로 가입한 계정이 있어요.')
    expect(screen.getByRole('link', { name: '로그인' })).toHaveAttribute('href', '/login')

    await user.click(screen.getByRole('button', { name: '계정 찾기' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(await screen.findByText('준비 중인 기능이에요')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '인증번호 받기' })).toBeDisabled()
  })

  it('다른 화면에 갔다 돌아오면 팝업·입력값 없이 처음부터', async () => {
    const user = userEvent.setup()
    const { setActivityMode } = renderSignupForm()

    await user.click(screen.getByRole('checkbox', { name: '약관 전체 동의' }))
    await sendCode(user, REGISTERED_PHONE)
    await screen.findByRole('dialog', { name: '이미 가입된 번호예요' })

    act(() => setActivityMode('hidden'))
    act(() => setActivityMode('visible'))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByLabelText(/휴대폰 번호/)).toHaveValue('')
    expect(screen.getByRole('checkbox', { name: '약관 전체 동의' })).not.toBeChecked()
  })

  it('발송에 실패하면 안내 토스트, 다시 누를 수 있음', async () => {
    server.use(
      graphqlApi.mutation('RequestPhoneVerification', () =>
        HttpResponse.json({
          errors: [{ message: '서버 오류', extensions: { code: 'COMMON_500' } }],
        }),
      ),
    )
    const user = userEvent.setup()
    renderSignupForm()

    await sendCode(user, NEW_PHONE)

    expect(await screen.findByText('인증번호를 보내지 못했어요')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '인증번호 받기' })).toBeEnabled()
  })

  it('약관 전체 동의와 개별 동의 연동', async () => {
    const user = userEvent.setup()
    renderSignupForm()
    const allAgree = screen.getByRole('checkbox', { name: '약관 전체 동의' })

    await user.click(allAgree)
    expect(screen.getByRole('checkbox', { name: /마케팅 정보 수신/ })).toBeChecked()

    await user.click(screen.getByRole('checkbox', { name: /마케팅 정보 수신/ }))
    expect(allAgree).not.toBeChecked()
  })
})

// layout의 GNB 로고·로그인 링크 대신 문서에 붙여 둔 앱 안 링크
function appendGnbLink(href: string) {
  const link = document.createElement('a')
  link.href = href
  link.textContent = '로그인'
  link.dataset.testid = 'gnb-link'
  document.body.append(link)
  return link
}

describe('SignupForm 작성 도중 이탈', () => {
  it('아무것도 입력하지 않았으면 묻지 않음', async () => {
    const user = userEvent.setup()
    renderSignupForm()

    await user.click(appendGnbLink('/login'))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('입력한 뒤 GNB 링크로 나가려 하면 확인, 계속 가입하면 그대로, 나가기면 이동', async () => {
    const user = userEvent.setup()
    renderSignupForm()
    await user.type(screen.getByLabelText(/휴대폰 번호/), NEW_PHONE)
    const loginLink = appendGnbLink('/login')

    await user.click(loginLink)
    const dialog = await screen.findByRole('dialog', { name: '회원가입을 그만둘까요?' })
    expect(dialog).toHaveTextContent(
      '지금 나가면 입력한 정보가 저장되지 않아 처음부터 다시 가입해야 해요.',
    )

    await user.click(screen.getByRole('button', { name: '계속 가입하기' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByLabelText(/휴대폰 번호/)).toHaveValue('010-9876-5432')
    expect(push).not.toHaveBeenCalled()

    await user.click(loginLink)
    await user.click(await screen.findByRole('button', { name: '나가기' }))
    expect(push).toHaveBeenCalledWith('/login')
  })

  it('입력한 뒤 브라우저 뒤로가기도 확인하고, 나가기면 이전 화면으로', async () => {
    const go = vi.spyOn(window.history, 'go').mockImplementation(() => {})
    const user = userEvent.setup()
    renderSignupForm()
    await user.type(screen.getByLabelText(/휴대폰 번호/), NEW_PHONE)

    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate'))
    })
    await user.click(await screen.findByRole('button', { name: '나가기' }))

    expect(go).toHaveBeenCalledWith(-2)
    go.mockRestore()
  })
})
