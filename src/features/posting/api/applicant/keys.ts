import type { PostingCountQueryVariables } from '@/gql/graphql'

const postingKeys = {
  // 모바일 필터 시트에서 적용 전 결과 수
  count: (variables: PostingCountQueryVariables) => ['postings', 'count', variables] as const,
}

export { postingKeys }
