import {
  keepPreviousData,
  skipToken,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query'
import { accountKeys } from '@/features/account/api/keys'
import type { OrganizationProfileFieldsFragment, UpdateOrganizationInput } from '@/gql/graphql'
import { ApiError } from '@/lib/apiError'
import {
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
} from './api'
import { organizationKeys } from './keys'

// 현재 단체를 아직 모르면(null) 요청 보류
function useOrganizationMembersQuery(organizationId: string | null) {
  return useQuery({
    queryKey: organizationKeys.members(organizationId ?? ''),
    queryFn: organizationId ? () => getOrganizationMembers(organizationId) : skipToken,
  })
}

function useOrganizationQuery(organizationId: string | null) {
  return useQuery({
    queryKey: organizationKeys.detail(organizationId ?? ''),
    queryFn: organizationId ? () => getOrganization(organizationId) : skipToken,
  })
}

// 저장 응답이 조회와 같은 필드라 다시 요청하지 않고 캐시에 바로 반영
async function setOrganizationDetail(
  queryClient: QueryClient,
  organization: OrganizationProfileFieldsFragment,
) {
  const detailKey = organizationKeys.detail(organization.id)
  // 저장 전 값을 담은 진행 중인 조회가 저장 결과를 덮지 않도록 취소
  await queryClient.cancelQueries({ queryKey: detailKey })
  queryClient.setQueryData(detailKey, organization)
}

function useUpdateOrganizationMutation(organizationId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: UpdateOrganizationInput) => updateOrganization(organizationId, input),
    onSuccess: (organization) => setOrganizationDetail(queryClient, organization),
  })
}

function useUpdateOrganizationLogoMutation(organizationId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (logo: File) => updateOrganizationLogo(organizationId, logo),
    onSuccess: async (organization) => {
      await setOrganizationDetail(queryClient, organization)
      void queryClient.invalidateQueries({ queryKey: accountKeys.me })
    },
  })
}

// 빈 검색어는 요청 보류, 입력 중 목록이 깜박이지 않도록 이전 결과 유지
function useKeywordSuggestionsQuery(prefix: string) {
  const trimmedPrefix = prefix.trim()

  return useQuery({
    queryKey: organizationKeys.keywordSuggestions(trimmedPrefix),
    queryFn: trimmedPrefix ? () => getKeywordSuggestions(trimmedPrefix) : skipToken,
    placeholderData: keepPreviousData,
  })
}

function useRegisterOrganizationSchoolQuery() {
  return useQuery({
    queryKey: organizationKeys.registerSchool,
    queryFn: getRegisterOrganizationSchool,
  })
}

function useMyOrganizationReviewsQuery() {
  return useQuery({
    queryKey: organizationKeys.myReviews,
    queryFn: getMyOrganizationReviews,
  })
}

// 현재 단체를 아직 모르면(null) 요청 보류
function useApprovalNoticeSeenAtQuery(organizationId: string | null) {
  return useQuery({
    queryKey: organizationKeys.approvalNotice(organizationId ?? ''),
    queryFn: organizationId ? () => getApprovalNoticeSeenAt(organizationId) : skipToken,
    // 다시 들어올 때 이전의 '안 봤음' 값으로 안내가 잠깐 다시 보이지 않도록 캐시를 남기지 않음
    gcTime: 0,
  })
}

function useOrganizationOpeningQuery(organizationId: string) {
  return useQuery({
    queryKey: organizationKeys.opening(organizationId),
    queryFn: () => getOrganizationOpening(organizationId),
  })
}

// 기록만 하고 다시 받지 않음, 지금 보고 있는 안내가 바로 사라지지 않게 함
function useMarkApprovalNoticeSeenMutation() {
  return useMutation({ mutationFn: markApprovalNoticeSeen })
}

// 버튼을 눌렀을 때만 확인해 mutation으로 다룸
function useCheckOrganizationNameMutation() {
  return useMutation({ mutationFn: getOrganizationNameAvailable })
}

function useRequestOrganizationEmailVerificationMutation() {
  return useMutation({ mutationFn: requestOrganizationEmailVerification })
}

// 이미 확인을 마친 메일이면 확인된 것으로 처리
function useVerifyOrganizationEmailMutation() {
  return useMutation({
    mutationFn: async ({ email, code }: { email: string; code: string }) => {
      try {
        return await verifyOrganizationEmail(email, code)
      } catch (error) {
        const isAlreadyConfirmed =
          error instanceof ApiError &&
          error.code === 'ORG_409' &&
          error.reason === 'EMAIL_ALREADY_CONFIRMED'
        if (isAlreadyConfirmed) {
          return true
        }
        throw error
      }
    },
  })
}

// 새 단체가 소속에 생기므로 내 정보를 다시 받음
// 심사 대기 화면이 새 심사 상태를 읽도록 소속 단체 정보를 다시 받음
function invalidateMyOrganizations(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: accountKeys.me }),
    queryClient.invalidateQueries({ queryKey: organizationKeys.myReviews }),
  ])
}

function useCreateOrganizationMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createOrganization,
    onSuccess: () => invalidateMyOrganizations(queryClient),
  })
}

function useResubmitOrganizationMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: resubmitOrganization,
    onSuccess: () => invalidateMyOrganizations(queryClient),
  })
}

export {
  useApprovalNoticeSeenAtQuery,
  useCheckOrganizationNameMutation,
  useCreateOrganizationMutation,
  useKeywordSuggestionsQuery,
  useMarkApprovalNoticeSeenMutation,
  useMyOrganizationReviewsQuery,
  useOrganizationMembersQuery,
  useOrganizationOpeningQuery,
  useOrganizationQuery,
  useRegisterOrganizationSchoolQuery,
  useRequestOrganizationEmailVerificationMutation,
  useResubmitOrganizationMutation,
  useUpdateOrganizationLogoMutation,
  useUpdateOrganizationMutation,
  useVerifyOrganizationEmailMutation,
}
