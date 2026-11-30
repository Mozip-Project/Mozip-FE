import {
  ChangePasswordDocument,
  MeDocument,
  MyAccountDocument,
  RequestPhoneChangeDocument,
  UpdateNotificationSettingsDocument,
  UpdateProfileDocument,
  VerifyPhoneChangeDocument,
  WithdrawDocument,
  type ChangePasswordInput,
  type UpdateNotificationSettingsInput,
  type UpdateProfileInput,
} from '@/gql/graphql'
import { requestGraphQL } from '@/lib/graphqlClient'
import { postRest } from '@/lib/restClient'

async function getMe() {
  const data = await requestGraphQL(MeDocument)
  return data.me
}

async function getMyAccount() {
  const data = await requestGraphQL(MyAccountDocument)
  return data.me
}

async function updateNotificationSettings(input: UpdateNotificationSettingsInput) {
  const data = await requestGraphQL(UpdateNotificationSettingsDocument, { input })
  return data.updateNotificationSettings
}

// 토큰이 없거나 만료돼도 성공, AUTH_006이면 쿠키가 남아 있어 ApiError로 전달
async function logout() {
  await postRest('/auth/logout')
}

async function withdraw() {
  const data = await requestGraphQL(WithdrawDocument)
  return data.withdraw
}

async function updateProfile(input: UpdateProfileInput) {
  const data = await requestGraphQL(UpdateProfileDocument, { input })
  return data.updateProfile
}

async function requestPhoneChange(phone: string) {
  const data = await requestGraphQL(RequestPhoneChangeDocument, { phone })
  return data.requestPhoneChange
}

async function verifyPhoneChange(phone: string, code: string) {
  const data = await requestGraphQL(VerifyPhoneChangeDocument, { phone, code })
  return data.verifyPhoneChange
}

async function changePassword(input: ChangePasswordInput) {
  const data = await requestGraphQL(ChangePasswordDocument, { input })
  return data.changePassword
}

export {
  changePassword,
  getMe,
  getMyAccount,
  logout,
  requestPhoneChange,
  updateNotificationSettings,
  updateProfile,
  verifyPhoneChange,
  withdraw,
}
