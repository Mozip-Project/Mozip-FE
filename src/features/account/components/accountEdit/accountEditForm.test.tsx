import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  accountEditHandlers,
  MOCK_VERIFICATION_CODE,
  resetAccountEdit,
} from '@/features/account/mocks/accountEditHandlers'
import {
  accountHandlers,
  getMockAccount,
  resetMyAccount,
  updateMockAccount,
} from '@/features/account/mocks/accountHandlers'
import { resetUploadedFiles } from '@/mocks/fileUploadHandlers'
import { graphqlApi } from '@/mocks/graphqlApi'
import { server } from '@/mocks/server'
import { ToastProvider } from '@/providers/toastProvider'
import { AccountEditForm } from './accountEditForm'

const BACK_LINK = { href: '/manage/mypage', label: '계정 설정' } as const

function renderAccountEditForm() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })

  render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AccountEditForm
          name="김모집"
          maskedPhone="010-****-5678"
          profileImageUrl={null}
          backLink={BACK_LINK}
        />
      </ToastProvider>
    </QueryClientProvider>,
  )
}

function getFileInput() {
  const fileInput = document.querySelector<HTMLInputElement>('input[type=file]')
  if (!fileInput) {
    throw new Error('파일 입력 없음')
  }
  return fileInput
}

// 응답 시점을 테스트가 정하도록 요청을 붙잡고, 풀면 성공 응답 반환
function holdMutation(operationName: string, data: Record<string, unknown>) {
  let release = () => {}
  server.use(
    graphqlApi.mutation(operationName, async () => {
      await new Promise<void>((resolve) => {
        release = resolve
      })
      return HttpResponse.json({ data })
    }),
  )
  return () => release()
}

beforeAll(() => {
  vi.stubEnv('NEXT_PUBLIC_GRAPHQL_ENDPOINT', 'https://api.test/graphql')
})

// 마이페이지는 실서버라 전역 handler에 없어 테스트에서만 등록
beforeEach(() => {
  server.use(...accountHandlers, ...accountEditHandlers)
})

afterEach(() => {
  resetMyAccount()
  resetAccountEdit()
  resetUploadedFiles()
  vi.restoreAllMocks()
})

afterAll(() => {
  vi.unstubAllEnvs()
})

describe('AccountEditForm 휴대폰 번호 인증', () => {
  it('인증번호 확인 중에는 번호를 바꾸거나 다시 받을 수 없음', async () => {
    const user = userEvent.setup()
    renderAccountEditForm()
    const newPhone = screen.getByLabelText(/새 휴대폰 번호/)

    await user.type(newPhone, '01098765432')
    await user.click(screen.getByRole('button', { name: '인증번호 받기' }))
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('인증번호가 발송되었습니다.'),
    )
    const releaseVerify = holdMutation('VerifyPhoneChange', { verifyPhoneChange: true })
    await user.type(screen.getByLabelText(/인증번호 입력/), MOCK_VERIFICATION_CODE)
    await user.click(screen.getByRole('button', { name: '확인' }))

    await waitFor(() => expect(newPhone).toBeDisabled())
    expect(screen.getByRole('button', { name: '인증번호 받기' })).toBeDisabled()
    expect(screen.getByLabelText(/인증번호 입력/)).toBeDisabled()

    releaseVerify()
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('인증이 완료되었습니다.'),
    )
  })
})

describe('AccountEditForm 저장', () => {
  async function typeNewPassword(user: ReturnType<typeof userEvent.setup>, current: string) {
    await user.type(screen.getByLabelText(/현재 비밀번호/), current)
    await user.type(screen.getByLabelText(/^새 비밀번호(?! 확인)/), 'newpass123!')
    await user.type(screen.getByLabelText(/새 비밀번호 확인/), 'newpass123!')
  }

  it('현재 비밀번호가 틀리면 그 칸에 표시·포커스하고 이름도 저장하지 않음', async () => {
    const user = userEvent.setup()
    renderAccountEditForm()
    const name = screen.getByLabelText(/이름/)

    await user.clear(name)
    await user.type(name, '이모집')
    await typeNewPassword(user, 'wrong-password1!')
    await user.click(screen.getByRole('button', { name: '저장' }))

    await waitFor(() =>
      expect(screen.getByLabelText(/현재 비밀번호/)).toHaveAttribute('aria-invalid', 'true'),
    )
    expect(screen.getByText('휴대폰 번호 또는 비밀번호가 일치하지 않습니다.')).toBeInTheDocument()
    // 저장 중 잠금이 풀린 뒤 오류 칸으로 포커스 이동
    await waitFor(() => expect(screen.getByLabelText(/현재 비밀번호/)).toHaveFocus())
    expect(getMockAccount().name).toBe('김모집')
  })

  it('비밀번호만 바뀌고 프로필 저장이 실패하면 비밀번호 변경 사실을 알림', async () => {
    const user = userEvent.setup()
    server.use(
      graphqlApi.mutation('UpdateProfile', () =>
        HttpResponse.json({
          errors: [{ message: '서버 오류', extensions: { code: 'COMMON_500' } }],
          data: null,
        }),
      ),
    )
    renderAccountEditForm()
    const name = screen.getByLabelText(/이름/)

    await user.clear(name)
    await user.type(name, '이모집')
    await typeNewPassword(user, 'mozip1234!')
    await user.click(screen.getByRole('button', { name: '저장' }))

    expect(
      await screen.findByText('비밀번호만 변경하고 나머지는 저장하지 못했어요'),
    ).toBeInTheDocument()
    expect(screen.getByLabelText(/현재 비밀번호/)).toHaveValue('')
  })
  it('저장 중에는 입력을 잠가 응답 뒤 초기화로 입력이 사라지지 않게 함', async () => {
    const user = userEvent.setup()
    const releaseSave = holdMutation('UpdateProfile', {
      updateProfile: { ...getMockAccount(), name: '이모집' },
    })
    renderAccountEditForm()
    const name = screen.getByLabelText(/이름/)

    await user.clear(name)
    await user.type(name, '이모집')
    await user.click(screen.getByRole('button', { name: '저장' }))

    await waitFor(() => expect(name).toBeDisabled())
    expect(screen.getByLabelText(/현재 비밀번호/)).toBeDisabled()

    releaseSave()
    expect(await screen.findByText('정보를 저장했어요')).toBeInTheDocument()
    expect(name).toBeEnabled()
  })
  it('편집 중 서버 이름이 바뀌어 들어와도 비밀번호만 바꾸면 이름을 보내지 않음', async () => {
    const user = userEvent.setup()
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })

    function renderForm(name: string) {
      return (
        <QueryClientProvider client={queryClient}>
          <ToastProvider>
            <AccountEditForm
              name={name}
              maskedPhone="010-****-5678"
              profileImageUrl={null}
              backLink={BACK_LINK}
            />
          </ToastProvider>
        </QueryClientProvider>
      )
    }

    const { rerender } = render(renderForm('김모집'))
    // 다른 곳에서 이름을 바꾼 뒤 계정 조회가 다시 일어나 새 이름이 prop으로 들어온 상황
    updateMockAccount({ name: '이모집' })
    rerender(renderForm('이모집'))

    await typeNewPassword(user, 'mozip1234!')
    await user.click(screen.getByRole('button', { name: '저장' }))

    expect(await screen.findByText('정보를 저장했어요')).toBeInTheDocument()
    expect(getMockAccount().name).toBe('이모집')
  })

  it('프로필 이미지를 올리지 못하면 아무것도 저장하지 않고 안내', async () => {
    const user = userEvent.setup()
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:new-profile')
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined)
    let updateProfileCount = 0
    server.use(
      http.post('*/api/files/presigned-url', () =>
        HttpResponse.json(
          { success: false, code: 'FILE_413', message: '용량 초과', data: null },
          { status: 413 },
        ),
      ),
      graphqlApi.mutation('UpdateProfile', () => {
        updateProfileCount += 1
      }),
    )
    renderAccountEditForm()
    const nameInput = screen.getByRole('textbox', { name: /이름/ })

    await user.clear(nameInput)
    await user.type(nameInput, '이모집')
    await user.upload(getFileInput(), new File(['me'], 'me.png', { type: 'image/png' }))
    await user.click(screen.getByRole('button', { name: '저장' }))

    expect(await screen.findByText('프로필 이미지를 올리지 못했어요')).toBeInTheDocument()
    expect(updateProfileCount).toBe(0)
    expect(nameInput).toHaveValue('이모집')
  })
})
