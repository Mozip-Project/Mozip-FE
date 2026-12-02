import { skipToken, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { recruitmentKeys } from '@/features/recruitment/api/organizer/keys'
import type { ManagedPostingFieldsFragment, PostingStatus } from '@/gql/graphql'
import {
  bumpPosting,
  deletePosting,
  getManagedPosting,
  getManagedPostingSummary,
  getOrganizationPostings,
  getPostingDraft,
  getPostingTabCounts,
  publishPosting,
  savePostingDraft,
  sendNotice,
  updatePosting,
} from './api'
import { managedPostingKeys, postingDraftKeys } from './keys'

// 팝업이 발송 중 닫히지 않도록 진행 여부를 키로 확인
const SEND_NOTICE_MUTATION_KEY = ['sendNotice'] as const

// 발송 결과가 바꾸는 조회 데이터가 없어 갱신 없음
function useSendNoticeMutation() {
  return useMutation({ mutationKey: SEND_NOTICE_MUTATION_KEY, mutationFn: sendNotice })
}

// 아직 저장하지 않은 공고(null)는 요청 보류
function useManagedPostingQuery(postingId: string | null) {
  return useQuery({
    queryKey: managedPostingKeys.detail(postingId ?? ''),
    queryFn: postingId ? () => getManagedPosting(postingId) : skipToken,
  })
}

// 현재 단체를 아직 모르면(null) 요청 보류
function useOrganizationPostingsQuery(
  organizationId: string | null,
  status: readonly PostingStatus[],
) {
  return useQuery({
    queryKey: managedPostingKeys.list(organizationId ?? '', status),
    queryFn: organizationId ? () => getOrganizationPostings(organizationId, status) : skipToken,
  })
}

function useManagedPostingSummaryQuery(organizationId: string | null) {
  return useQuery({
    queryKey: managedPostingKeys.summary(organizationId ?? ''),
    queryFn: organizationId ? () => getManagedPostingSummary(organizationId) : skipToken,
  })
}

function usePostingTabCountsQuery(organizationId: string | null) {
  return useQuery({
    queryKey: managedPostingKeys.tabCounts(organizationId ?? ''),
    queryFn: organizationId ? () => getPostingTabCounts(organizationId) : skipToken,
  })
}

// 목록에서 먼저 빼고 실패하면 되돌림, 끝나면 탭 숫자까지 다시 조회
function useDeletePostingMutation() {
  const queryClient = useQueryClient()
  const listsKey = managedPostingKeys.lists

  return useMutation({
    mutationFn: deletePosting,
    onMutate: async (postingId) => {
      await queryClient.cancelQueries({ queryKey: listsKey })
      const previousLists = queryClient.getQueriesData<ManagedPostingFieldsFragment[]>({
        queryKey: listsKey,
      })

      queryClient.setQueriesData<ManagedPostingFieldsFragment[]>(
        { queryKey: listsKey },
        (postings) => postings?.filter((posting) => posting.id !== postingId),
      )

      return { previousLists }
    },
    onError: (_error, _postingId, context) => {
      context?.previousLists.forEach(([queryKey, postings]) => {
        queryClient.setQueryData(queryKey, postings)
      })
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: managedPostingKeys.all }),
  })
}

// 순위·잔여 횟수 재조회까지 기다려 팝업이 닫힐 때 바뀐 값 표시
function useBumpPostingMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: bumpPosting,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: managedPostingKeys.all }),
  })
}

function usePostingDraftQuery(postingId: string) {
  return useQuery({
    queryKey: postingDraftKeys.detail(postingId),
    queryFn: () => getPostingDraft(postingId),
  })
}

// 응답이 저장된 공고 전체라 작성 화면 값은 다시 요청하지 않고 바로 교체, 첫 저장이면 작성 중 탭 숫자도 바뀜
// LNB 공고 제목도 저장한 제목으로 갱신
function useSavePostingDraftMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: savePostingDraft,
    onSuccess: (posting) => {
      queryClient.setQueryData(postingDraftKeys.detail(posting.id), posting)
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: managedPostingKeys.all }),
        queryClient.invalidateQueries({ queryKey: recruitmentKeys.posting(posting.id) }),
      ])
    },
  })
}

// 공고 관리 상세·LNB 제목까지 수정한 값으로 갱신
function useUpdatePostingMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updatePosting,
    onSuccess: (posting) => {
      queryClient.setQueryData(postingDraftKeys.detail(posting.id), posting)
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: managedPostingKeys.all }),
        queryClient.invalidateQueries({ queryKey: recruitmentKeys.posting(posting.id) }),
      ])
    },
  })
}

// LNB 단계 상태, 작성 화면 상태도 게시로 바뀜
// 작성 화면은 열린 채 재조회하면 이동 전에 수정 화면으로 바뀌어 다음 진입 때만 조회
function usePublishPostingMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: publishPosting,
    onSuccess: (_posting, postingId) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: managedPostingKeys.all }),
        queryClient.invalidateQueries({ queryKey: recruitmentKeys.posting(postingId) }),
        queryClient.invalidateQueries({
          queryKey: postingDraftKeys.detail(postingId),
          refetchType: 'none',
        }),
      ]),
  })
}

export {
  SEND_NOTICE_MUTATION_KEY,
  useBumpPostingMutation,
  usePostingDraftQuery,
  usePostingTabCountsQuery,
  usePublishPostingMutation,
  useSavePostingDraftMutation,
  useDeletePostingMutation,
  useManagedPostingQuery,
  useManagedPostingSummaryQuery,
  useOrganizationPostingsQuery,
  useSendNoticeMutation,
  useUpdatePostingMutation,
}
