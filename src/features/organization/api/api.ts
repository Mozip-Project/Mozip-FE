import {
  CreateOrganizationDocument,
  KeywordSuggestionsDocument,
  MarkApprovalNoticeSeenDocument,
  MyOrganizationReviewsDocument,
  OrganizationMembersDocument,
  OrganizationNameAvailableDocument,
  OrganizationApprovalNoticeDocument,
  OrganizationOpeningDocument,
  OrganizationProfileDocument,
  RegisterOrganizationSchoolDocument,
  RequestOrganizationEmailVerificationDocument,
  ResubmitOrganizationDocument,
  UpdateOrganizationDocument,
  UpdateOrganizationLogoDocument,
  VerifyOrganizationEmailDocument,
  type CreateOrganizationInput,
  type ResubmitOrganizationInput,
  type UpdateOrganizationInput,
} from '@/gql/graphql'
import { uploadFile } from '@/lib/fileUpload'
import { requestGraphQL } from '@/lib/graphqlClient'
import { compressImage } from '@/lib/imageCompression'

const LOGO_MAX_SIDE_PX = 480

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
  const { fileKey } = await uploadFile(await compressImage(logo, LOGO_MAX_SIDE_PX), 'ORG_LOGO')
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

// 개설 완료 안내를 처음 본 시각, 안 봤으면 null
async function getApprovalNoticeSeenAt(organizationId: string) {
  const data = await requestGraphQL(OrganizationApprovalNoticeDocument, { id: organizationId })
  return data.organization.approvalNoticeSeenAt ?? null
}

async function markApprovalNoticeSeen(organizationId: string) {
  const data = await requestGraphQL(MarkApprovalNoticeSeenDocument, { organizationId })
  return data.markApprovalNoticeSeen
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

async function resubmitOrganization({
  id,
  input,
}: {
  id: string
  input: ResubmitOrganizationInput
}) {
  const data = await requestGraphQL(ResubmitOrganizationDocument, { id, input })
  return data.resubmitOrganization
}

export {
  createOrganization,
  getApprovalNoticeSeenAt,
  getKeywordSuggestions,
  getMyOrganizationReviews,
  getOrganization,
  getOrganizationMembers,
  getOrganizationNameAvailable,
  getOrganizationOpening,
  getRegisterOrganizationSchool,
  markApprovalNoticeSeen,
  requestOrganizationEmailVerification,
  resubmitOrganization,
  updateOrganization,
  updateOrganizationLogo,
  verifyOrganizationEmail,
}
