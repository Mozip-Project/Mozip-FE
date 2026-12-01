import {
  RequestSchoolEmailVerificationDocument,
  SchoolEmailVerificationStatusDocument,
  SchoolsDocument,
  VerifySchoolEmailDocument,
} from '@/gql/graphql'
import { requestGraphQL } from '@/lib/graphqlClient'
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

async function getSchools(keyword: string) {
  const data = await requestGraphQL(SchoolsDocument, { keyword })
  return data.schools
}

async function requestSchoolEmailVerification(email: string) {
  const data = await requestGraphQL(RequestSchoolEmailVerificationDocument, { email })
  return data.requestSchoolEmailVerification
}

async function getSchoolEmailVerificationStatus(email: string) {
  const data = await requestGraphQL(SchoolEmailVerificationStatusDocument, { email })
  return data.schoolEmailVerificationStatus
}

async function verifySchoolEmail(email: string, code: string) {
  const data = await requestGraphQL(VerifySchoolEmailDocument, { email, code })
  return data.verifySchoolEmail
}

export {
  getSchoolEmailVerificationStatus,
  getSchools,
  login,
  logout,
  requestSchoolEmailVerification,
  verifySchoolEmail,
}
export type { LoginInput }
