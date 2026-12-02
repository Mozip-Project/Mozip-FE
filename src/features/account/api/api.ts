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

async function withdraw() {
  const data = await requestGraphQL(WithdrawDocument)
  return data.withdraw
}

async function updateProfile(input: UpdateProfileInput) {
  const data = await requestGraphQL(UpdateProfileDocument, { input })
  return data.updateProfile
}

async function requestPhoneChange(newPhone: string) {
  const data = await requestGraphQL(RequestPhoneChangeDocument, { newPhone })
  return data.requestPhoneChange
}

// 인증번호가 맞으면 서버가 바로 번호를 바꾸고 true, 불일치·만료는 false
async function verifyPhoneChange(newPhone: string, code: string) {
  const data = await requestGraphQL(VerifyPhoneChangeDocument, { newPhone, code })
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
  requestPhoneChange,
  updateNotificationSettings,
  updateProfile,
  verifyPhoneChange,
  withdraw,
}
