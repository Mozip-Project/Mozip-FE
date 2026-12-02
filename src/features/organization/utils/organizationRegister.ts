import type {
  OrganizationEmailError,
  OrganizationProofFile,
  OrganizationRegisterValues,
} from '@/features/organization/types'
import { isValidLinkInput } from '@/features/organization/utils/organizationLink'
import type {
  CreateOrganizationInput,
  MyOrganizationReviewsQuery,
  ResubmitOrganizationInput,
} from '@/gql/graphql'
import { ApiError } from '@/lib/apiError'
import { getFileNameFromUrl } from '@/utils/file'

const SCHEME_PATTERN = /^[a-z][a-z\d+.-]*:\/\//i
// 주소에서 이름을 읽지 못한 이전 증빙 파일
const SAVED_PROOF_FILE_NAME = '이전에 올린 파일'

type CompletionValues = Pick<
  OrganizationRegisterValues,
  'verifiedEmail' | 'proofLink' | 'proofFile'
>

// 메일 인증 + 올바른 링크나 업로드를 마친 파일 중 하나 이상
function isCertificationComplete({ verifiedEmail, proofLink, proofFile }: CompletionValues) {
  const hasValidLink = proofLink.trim() !== '' && isValidLinkInput(proofLink)
  // 올리는 중이면 끝날 때까지 심사 요청 불가
  const hasValidFile = proofFile?.status === 'uploaded' || proofFile?.status === 'saved'
  return verifiedEmail !== null && (hasValidLink || hasValidFile)
}

// 새로 다 올린 파일, 이전에 올려 둔 파일은 그 키를 다시 보냄
function getProofFileKey(proofFile: OrganizationProofFile | null) {
  return proofFile?.status === 'uploaded' || proofFile?.status === 'saved'
    ? proofFile.fileKey
    : null
}

// 단체 설정 링크와 같이 스킴이 없으면 https://를 붙여 보냄
function toProofLink(proofLink: string) {
  const trimmedLink = proofLink.trim()
  if (!trimmedLink || !isValidLinkInput(trimmedLink)) {
    return null
  }
  return SCHEME_PATTERN.test(trimmedLink) ? trimmedLink : `https://${trimmedLink}`
}

type RegisterInputSource = {
  values: OrganizationRegisterValues
  schoolId: string | null
  proofFileKey: string | null
}

// 교내만 학교를 보내고 연합은 학교를 넣으면 서버가 거절
// 학생회 세부 구분(councilLevel)은 받지 않기로 함, 백엔드가 필수 조건을 풀기로 함(12-02)
// 재등록 입력은 팀 사용 여부(noTeam)를 받지 않아 생성 입력에서만 더함
function toResubmitOrganizationInput({
  values,
  schoolId,
  proofFileKey,
}: RegisterInputSource): ResubmitOrganizationInput | null {
  const { name, type, scope, proofLink, verifiedEmail } = values
  if (type === null || scope === null || verifiedEmail === null) {
    return null
  }
  if (scope === 'CAMPUS' && schoolId === null) {
    return null
  }
  return {
    name: name.trim(),
    type,
    scope,
    schoolId: scope === 'CAMPUS' ? schoolId : null,
    proofLink: toProofLink(proofLink),
    proofFileKey,
    email: verifiedEmail,
  }
}

function toCreateOrganizationInput(source: RegisterInputSource): CreateOrganizationInput | null {
  const input = toResubmitOrganizationInput(source)
  return input && { ...input, noTeam: false }
}

type RejectedOrganization = Pick<
  MyOrganizationReviewsQuery['me']['memberships'][number]['organization'],
  'name' | 'type' | 'scope' | 'email' | 'proofLink' | 'proofFileUrl' | 'proofFileKey'
>

// 반려 단체를 고쳐 다시 신청할 때 이전 입력을 채움
// 이름은 반려 단체 것이라 다시 쓸 수 있고, 메일은 그대로 두면 다시 인증하지 않음
function toRejectedRegisterValues(organization: RejectedOrganization): OrganizationRegisterValues {
  const { name, type, scope, email, proofLink, proofFileUrl, proofFileKey } = organization
  return {
    name,
    checkedName: name,
    type,
    scope,
    email: email ?? '',
    emailCode: '',
    verifiedEmail: email ?? null,
    proofLink: proofLink ?? '',
    proofFile: proofFileUrl
      ? {
          id: proofFileUrl,
          status: 'saved',
          name: getFileNameFromUrl(proofFileUrl) ?? SAVED_PROOF_FILE_NAME,
          fileKey: proofFileKey,
        }
      : null,
  }
}

// 발송·심사 요청에서 메일 칸에 보여 줄 거절, 그 밖의 실패는 null
function getOrganizationEmailError(error: unknown): OrganizationEmailError | null {
  if (!(error instanceof ApiError)) {
    return null
  }
  if (error.code === 'COMMON_400' && error.reason === 'EMAIL_INVALID') {
    return 'INVALID'
  }
  if (error.code === 'COMMON_400' && error.reason === 'EMAIL_NOT_VERIFIED') {
    return 'NOT_VERIFIED'
  }
  if (error.code === 'ORG_409' && error.reason === 'EMAIL_ALREADY_USED') {
    return 'ALREADY_USED'
  }
  return null
}

export {
  getOrganizationEmailError,
  getProofFileKey,
  isCertificationComplete,
  toCreateOrganizationInput,
  toRejectedRegisterValues,
  toResubmitOrganizationInput,
}
