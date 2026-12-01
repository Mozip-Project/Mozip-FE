import type {
  ActivityCategory,
  OrganizationProfileValues,
} from '@/features/organization/schemas/organizationProfileSchema'
import type {
  OrganizationField,
  OrganizationProfileFieldsFragment,
  OrganizationScope,
  OrganizationType,
  ReviewStatus,
  UpdateOrganizationInput,
} from '@/gql/graphql'
import type { ApiError } from '@/lib/apiError'

const ORGANIZATION_TYPE_LABEL = {
  CLUB: '동아리',
  ACADEMIC: '학회',
  STUDENT_COUNCIL: '학생회',
} satisfies Record<OrganizationType, string>

const ORGANIZATION_SCOPE_LABEL = {
  CAMPUS: '교내',
  UNION: '연합',
} satisfies Record<OrganizationScope, string>

// TODO: Figma는 완료만 있어 심사 중·반려 문구 디자인 확인 필요
const REVIEW_STATUS_LABEL = {
  PENDING: '심사 중',
  APPROVED: '완료',
  REJECTED: '반려',
} satisfies Record<ReviewStatus, string>

type OrganizationSummary = {
  type: string
  scope: string
  // 연합 단체는 학교가 없어 학교 칸을 숨김
  school: string | null
  certification: string
}

function toOrganizationSummary(
  organization: Pick<
    OrganizationProfileFieldsFragment,
    'type' | 'scope' | 'school' | 'reviewStatus'
  >,
): OrganizationSummary {
  return {
    type: ORGANIZATION_TYPE_LABEL[organization.type],
    scope: ORGANIZATION_SCOPE_LABEL[organization.scope],
    school: organization.school?.name ?? null,
    certification: REVIEW_STATUS_LABEL[organization.reviewStatus],
  }
}

const ACTIVITY_CATEGORY_BY_FIELD = {
  ACADEMIC_STUDY: '학술 · 스터디',
  IT_DEV: 'IT · 개발',
  DESIGN_MEDIA: '디자인 · 미디어',
  PERFORMANCE_MUSIC: '공연 · 음악',
  SPORTS: '체육 · 스포츠',
  CULTURE_HOBBY: '문화 · 취미',
  VOLUNTEER: '봉사 · 사회참여',
  LANGUAGE_GLOBAL: '어학 · 국제교류',
  STARTUP_BUSINESS: '창업 · 비즈니스',
  RELIGION: '종교',
  ETC: '기타',
} satisfies Record<OrganizationField, ActivityCategory>

// 위 표를 뒤집은 값, fromEntries가 키 타입을 잃어 단언하고 왕복 테스트로 누락 확인
const FIELD_BY_ACTIVITY_CATEGORY = Object.fromEntries(
  Object.entries(ACTIVITY_CATEGORY_BY_FIELD).map(([field, category]) => [category, field]),
) as Record<ActivityCategory, OrganizationField>

function isStudentCouncil({ type }: Pick<OrganizationProfileFieldsFragment, 'type'>) {
  return type === 'STUDENT_COUNCIL'
}

// 로고는 파일 업로드 전용 입력이라 기존 로고는 logoUrl로 따로 표시
function toOrganizationProfileValues(
  organization: OrganizationProfileFieldsFragment,
): OrganizationProfileValues {
  return {
    logo: null,
    introduction: organization.tagline ?? '',
    categories: organization.fields.map((field) => ACTIVITY_CATEGORY_BY_FIELD[field]),
    keywords: organization.keywords,
    // 서버는 링크 1개 이상을 요구하므로 비어 있으면 입력란 하나를 둠
    links:
      organization.links.length > 0
        ? organization.links.map(({ url }) => ({ url }))
        : [{ url: '' }],
  }
}

// 서버는 보낸 값으로 전체 교체해 화면에 없는 소개·메일은 조회한 값을 그대로 보냄
function toUpdateOrganizationInput(
  values: OrganizationProfileValues,
  organization: Pick<OrganizationProfileFieldsFragment, 'type' | 'description' | 'email'>,
): UpdateOrganizationInput {
  return {
    tagline: values.introduction.trim(),
    description: organization.description,
    email: organization.email,
    // 학생회는 화면에 활동 분야가 없어 빈 배열
    fields: isStudentCouncil(organization)
      ? []
      : values.categories.map((category) => FIELD_BY_ACTIVITY_CATEGORY[category]),
    keywords: values.keywords,
    // 프로토콜 없는 주소는 서버가 https://를 붙임
    links: values.links.map(({ url }) => url.trim()),
  }
}

type ProfileFieldPath = 'introduction' | 'categories' | 'keywords'

// 서버 입력 필드 이름 → 폼 입력 위치
const PROFILE_FIELD_BY_SERVER_FIELD: Record<string, ProfileFieldPath> = {
  tagline: 'introduction',
  fields: 'categories',
  keywords: 'keywords',
}

// 서버 안내가 "잘못된 요청입니다."뿐이라 원인별 문구로 대체, 링크는 몇 번째인지 오지 않아 토스트로 안내
const SAVE_ERROR_MESSAGE_BY_REASON: Record<string, string> = {
  FIELDS_REQUIRED: '활동 분야를 선택해 주세요',
  LINK_URL_INVALID: '링크 주소를 확인해 주세요',
}

function toProfileFieldErrors(fieldErrors: ApiError['fieldErrors']) {
  return fieldErrors.flatMap(({ field, message }) => {
    const path = PROFILE_FIELD_BY_SERVER_FIELD[field]
    return path ? [{ path, message }] : []
  })
}

function getSaveErrorMessage({ reason, message }: Pick<ApiError, 'reason' | 'message'>) {
  const reasonMessage = reason ? SAVE_ERROR_MESSAGE_BY_REASON[reason] : undefined
  return reasonMessage ?? message
}

export {
  ACTIVITY_CATEGORY_BY_FIELD,
  ORGANIZATION_SCOPE_LABEL,
  ORGANIZATION_TYPE_LABEL,
  getSaveErrorMessage,
  isStudentCouncil,
  toOrganizationProfileValues,
  toOrganizationSummary,
  toProfileFieldErrors,
  toUpdateOrganizationInput,
}
export type { OrganizationSummary, ProfileFieldPath }
