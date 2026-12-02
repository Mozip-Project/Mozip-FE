import {
  CreateOrganizationDocument,
  KeywordSuggestionsDocument,
  MarkOrganizationOpeningNoticeSeenDocument,
  MyOrganizationReviewsDocument,
  OrganizationMembersDocument,
  OrganizationNameAvailableDocument,
  OrganizationOpeningDocument,
  OrganizationOpeningNoticeSeenDocument,
  OrganizationProfileDocument,
  RegisterOrganizationSchoolDocument,
  RequestOrganizationEmailVerificationDocument,
  UpdateOrganizationDocument,
  UpdateOrganizationLogoDocument,
  VerifyOrganizationEmailDocument,
  type CreateOrganizationInput,
  type UpdateOrganizationInput,
} from '@/gql/graphql'
import { uploadFile } from '@/lib/fileUpload'
import { requestGraphQL } from '@/lib/graphqlClient'

async function getOrganizationMembers(organizationId: string) {
  const data = await requestGraphQL(OrganizationMembersDocument, { organizationId })
  return data.members
}

async function getOrganization(organizationId: string) {
  const data = await requestGraphQL(OrganizationProfileDocument, { id: organizationId })
  return data.organization
}

async function updateOrganization(organizationId: string, input: UpdateOrganizationInput) {
  const data = await requestGraphQL(UpdateOrganizationDocument, { id: organizationId, input })
  return data.updateOrganization
}

// 업로드한 파일의 키로 로고 변경, 업로드가 실패하면 FileUploadError
async function updateOrganizationLogo(organizationId: string, logo: File) {
  const { fileKey } = await uploadFile(logo, 'ORG_LOGO')
  const data = await requestGraphQL(UpdateOrganizationLogoDocument, {
    input: { organizationId, fileKey },
  })
  return data.updateOrganizationLogo
}

async function getKeywordSuggestions(prefix: string) {
  const data = await requestGraphQL(KeywordSuggestionsDocument, { prefix })
  return data.keywordSuggestions
}

async function getRegisterOrganizationSchool() {
  const data = await requestGraphQL(RegisterOrganizationSchoolDocument)
  return data.me.school
}

async function getMyOrganizationReviews() {
  const data = await requestGraphQL(MyOrganizationReviewsDocument)
  return data.me.memberships
}

async function getOrganizationOpening(organizationId: string) {
  const data = await requestGraphQL(OrganizationOpeningDocument, { id: organizationId })
  return data.organization
}

async function getOrganizationOpeningNoticeSeen(organizationId: string) {
  const data = await requestGraphQL(OrganizationOpeningNoticeSeenDocument, { organizationId })
  return data.organizationOpeningNoticeSeen
}

async function markOrganizationOpeningNoticeSeen(organizationId: string) {
  const data = await requestGraphQL(MarkOrganizationOpeningNoticeSeenDocument, { organizationId })
  return data.markOrganizationOpeningNoticeSeen
}

// 같은 이름의 단체가 없으면 true
async function getOrganizationNameAvailable(name: string) {
  const data = await requestGraphQL(OrganizationNameAvailableDocument, { name })
  return data.organizationNameAvailable
}

async function requestOrganizationEmailVerification(email: string) {
  const data = await requestGraphQL(RequestOrganizationEmailVerificationDocument, { email })
  return data.requestOrganizationEmailVerification
}

async function verifyOrganizationEmail(email: string, code: string) {
  const data = await requestGraphQL(VerifyOrganizationEmailDocument, { email, code })
  return data.verifyOrganizationEmail
}

async function createOrganization(input: CreateOrganizationInput) {
  const data = await requestGraphQL(CreateOrganizationDocument, { input })
  return data.createOrganization
}

export {
  createOrganization,
  getKeywordSuggestions,
  getMyOrganizationReviews,
  getOrganization,
  getOrganizationMembers,
  getOrganizationNameAvailable,
  getOrganizationOpening,
  getOrganizationOpeningNoticeSeen,
  getRegisterOrganizationSchool,
  markOrganizationOpeningNoticeSeen,
  requestOrganizationEmailVerification,
  updateOrganization,
  updateOrganizationLogo,
  verifyOrganizationEmail,
}
