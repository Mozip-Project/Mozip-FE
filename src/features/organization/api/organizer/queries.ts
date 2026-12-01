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
import {
  createOrganization,
  getKeywordSuggestions,
  getMyOrganizationReviews,
  getOrganization,
  getOrganizationMembers,
  getOrganizationNameAvailable,
  getRegisterOrganizationSchool,
  requestOrganizationEmailVerification,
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

// 버튼을 눌렀을 때만 확인해 mutation으로 다룸
function useCheckOrganizationNameMutation() {
  return useMutation({ mutationFn: getOrganizationNameAvailable })
}

function useRequestOrganizationEmailVerificationMutation() {
  return useMutation({ mutationFn: requestOrganizationEmailVerification })
}

function useVerifyOrganizationEmailMutation() {
  return useMutation({
    mutationFn: ({ email, code }: { email: string; code: string }) =>
      verifyOrganizationEmail(email, code),
  })
}

// 새 단체가 소속에 생기므로 내 정보를 다시 받음
function useCreateOrganizationMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createOrganization,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: accountKeys.me }),
        queryClient.invalidateQueries({ queryKey: organizationKeys.myReviews }),
      ]),
  })
}

export {
  useCheckOrganizationNameMutation,
  useCreateOrganizationMutation,
  useKeywordSuggestionsQuery,
  useMyOrganizationReviewsQuery,
  useOrganizationMembersQuery,
  useOrganizationQuery,
  useRegisterOrganizationSchoolQuery,
  useRequestOrganizationEmailVerificationMutation,
  useUpdateOrganizationLogoMutation,
  useUpdateOrganizationMutation,
  useVerifyOrganizationEmailMutation,
}
