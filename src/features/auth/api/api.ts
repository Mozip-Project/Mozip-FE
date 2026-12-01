import { postRest } from '@/lib/restClient'

type LoginInput = {
  phone: string
  password: string
}

async function login(input: LoginInput) {
  await postRest('/auth/login', input)
}

// 토큰이 없거나 만료돼도 성공, AUTH_006이면 쿠키가 남아 있어 ApiError로 전달
async function logout() {
  await postRest('/auth/logout')
}

export { login, logout }
export type { LoginInput }
