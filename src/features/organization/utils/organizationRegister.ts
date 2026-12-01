import type { OrganizationRegisterValues } from '@/features/organization/types'
import { isValidLinkInput } from '@/features/organization/utils/organizationLink'
import type { CreateOrganizationInput } from '@/gql/graphql'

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
// TODO: 인증한 단체 메일을 받을 필드가 서버에 없어 보내지 못함, 백엔드 확인 필요
function toCreateOrganizationInput({
  values,
  schoolId,
  proofFileUrl,
}: CreateInputSource): CreateOrganizationInput | null {
  const { name, type, scope, proofLink } = values
  if (type === null || scope === null) {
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
  }
}

export { isCertificationComplete, toCreateOrganizationInput }
