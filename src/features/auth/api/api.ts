import {
  RequestPhoneVerificationDocument,
  RequestSchoolEmailVerificationDocument,
  SchoolEmailVerificationStatusDocument,
  SchoolsDocument,
  VerifyPhoneDocument,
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

type SignupInput = {
  // 숫자만
  phone: string
  password: string
  name: string
  termsAgreed: boolean
  // 명세는 생략 가능이지만 개발 서버는 빠지면 COMMON_400이라 항상 보냄
  marketingAgreed: boolean
  // verifySchoolEmail 통과 후 10분 안에 같은 메일
  schoolEmail: string
  // 회원가입 전 업로드(signup-profile-image)로 받은 fileKey, 필드 이름과 달리 주소가 아님
  profileImageUrl?: string
}

// 가입만 처리하고 로그인 쿠키는 주지 않음
async function signup(input: SignupInput) {
  await postRest('/auth/signup', input)
}

// phone은 숫자만
async function requestPhoneVerification(phone: string) {
  const data = await requestGraphQL(RequestPhoneVerificationDocument, { phone })
  return data.requestPhoneVerification
}

// 불일치·만료는 false
async function verifyPhone(phone: string, code: string) {
  const data = await requestGraphQL(VerifyPhoneDocument, { phone, code })
  return data.verifyPhone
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
  requestPhoneVerification,
  requestSchoolEmailVerification,
  signup,
  verifyPhone,
  verifySchoolEmail,
}
export type { LoginInput, SignupInput }
