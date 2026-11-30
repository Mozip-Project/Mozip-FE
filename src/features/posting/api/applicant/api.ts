import {
  PostingCountDocument,
  PostingDocument,
  PostingsDocument,
  ReportPostingDocument,
  type PostingCountQueryVariables,
  type PostingsQueryVariables,
  type ReportPostingMutationVariables,
} from '@/gql/graphql'
import { requestGraphQL } from '@/lib/graphqlClient'

async function getPostings(variables: PostingsQueryVariables) {
  const data = await requestGraphQL(PostingsDocument, variables)
  return data.postings
}

async function getPostingCount(variables: PostingCountQueryVariables) {
  const data = await requestGraphQL(PostingCountDocument, variables)
  return data.postings.totalCount
}

async function getPostingDetail(id: string) {
  const data = await requestGraphQL(PostingDocument, { id })
  return data.posting
}

async function reportPosting(variables: ReportPostingMutationVariables) {
  const data = await requestGraphQL(ReportPostingDocument, variables)
  return data.reportPosting
}

export { getPostingCount, getPostingDetail, getPostings, reportPosting }
