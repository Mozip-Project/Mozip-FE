import type {
  OrganizationEmailError,
  OrganizationRegisterValues,
} from '@/features/organization/types'
import { isValidLinkInput } from '@/features/organization/utils/organizationLink'
import type { CreateOrganizationInput } from '@/gql/graphql'
import { ApiError } from '@/lib/apiError'

const SCHEME_PATTERN = /^[a-z][a-z\d+.-]*:\/\//i

type CompletionValues = Pick<
  OrganizationRegisterValues,
  'verifiedEmail' | 'proofLink' | 'proofFile'
>

// 메일 인증 + 올바른 링크나 업로드를 마친 파일 중 하나 이상
function isCertificationComplete({ verifiedEmail, proofLink, proofFile }: CompletionValues) {
  const hasValidLink = proofLink.trim() !== '' && isValidLinkInput(proofLink)
  // 올리는 중이면 끝날 때까지 심사 요청 불가
  const hasValidFile = proofFile?.status === 'uploaded'
  return verifiedEmail !== null && (hasValidLink || hasValidFile)
}

// 단체 설정 링크와 같이 스킴이 없으면 https://를 붙여 보냄
function toProofLink(proofLink: string) {
  const trimmedLink = proofLink.trim()
  if (!trimmedLink || !isValidLinkInput(trimmedLink)) {
    return null
  }
  return SCHEME_PATTERN.test(trimmedLink) ? trimmedLink : `https://${trimmedLink}`
}

type CreateInputSource = {
  values: OrganizationRegisterValues
  schoolId: string | null
  proofFileUrl: string | null
}

// 교내만 학교를 보내고 연합은 학교를 넣으면 서버가 거절
// 학생회 세부 구분(councilLevel)은 받지 않기로 함, 백엔드가 필수 조건을 풀기로 함(12-02)
function toCreateOrganizationInput({
  values,
  schoolId,
  proofFileUrl,
}: CreateInputSource): CreateOrganizationInput | null {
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
    noTeam: false,
    proofLink: toProofLink(proofLink),
    proofFileUrl,
    email: verifiedEmail,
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

export { getOrganizationEmailError, isCertificationComplete, toCreateOrganizationInput }
