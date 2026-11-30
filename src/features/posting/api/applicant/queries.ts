import { keepPreviousData, skipToken, useMutation, useQuery } from '@tanstack/react-query'
import type { PostingCountQueryVariables } from '@/gql/graphql'
import { getPostingCount, reportPosting } from './api'
import { postingKeys } from './keys'

// 조건을 바꾸는 동안 이전 수 유지, null이면 요청 보류
function usePostingCountQuery(variables: PostingCountQueryVariables | null) {
  return useQuery({
    queryKey: postingKeys.count(variables ?? {}),
    queryFn: variables ? () => getPostingCount(variables) : skipToken,
    placeholderData: keepPreviousData,
  })
}

function useReportPostingMutation() {
  return useMutation({ mutationFn: reportPosting })
}

export { usePostingCountQuery, useReportPostingMutation }
