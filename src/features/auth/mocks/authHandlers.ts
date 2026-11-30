import { delay, http, HttpResponse } from 'msw'
import { setMockLoggedIn } from '@/features/account/mocks/mockLogin'
import { MOCK_RESPONSE_DELAY_MS } from '@/mocks/responseDelay'

// Swagger 예시 계정, 이 값만 성공하고 나머지는 불일치 응답
const MOCK_LOGIN_PHONE = '01012345678'
const MOCK_LOGIN_PASSWORD = 'mozip1234'
// 서버 access_token 만료 시간(초)
const ACCESS_TOKEN_EXPIRES_IN_SECONDS = 1800

function readString(source: unknown, key: string) {
  const value: unknown = Reflect.get(Object(source), key)
  return typeof value === 'string' ? value : undefined
}

const authHandlers = [
  // 엔드포인트 origin과 관계없이 처리, 실제 쿠키는 발급하지 않고 MSW me 응답만 로그인 상태로 전환
  http.post('*/auth/login', async ({ request }) => {
    await delay(MOCK_RESPONSE_DELAY_MS)
    const body: unknown = await request.json()
    const isMatched =
      readString(body, 'phone') === MOCK_LOGIN_PHONE &&
      readString(body, 'password') === MOCK_LOGIN_PASSWORD

    if (!isMatched) {
      return HttpResponse.json(
        {
          success: false,
          code: 'AUTH_001',
          message: '휴대폰 번호 또는 비밀번호가 일치하지 않습니다.',
          data: null,
        },
        { status: 401 },
      )
    }

    setMockLoggedIn(true)
    return HttpResponse.json({
      success: true,
      code: 'OK',
      message: '요청이 성공했습니다.',
      data: {
        userId: 1,
        name: '김모집',
        lastRole: 'APPLICANT',
        accessTokenExpiresIn: ACCESS_TOKEN_EXPIRES_IN_SECONDS,
      },
    })
  }),

  // 엔드포인트 origin과 관계없이 처리, 실제 쿠키는 지우지 않음
  http.post('*/auth/logout', async () => {
    await delay(MOCK_RESPONSE_DELAY_MS)
    setMockLoggedIn(false)
    return HttpResponse.json({
      success: true,
      code: 'OK',
      message: '요청이 성공했습니다.',
      data: null,
    })
  }),
]

export { authHandlers }
