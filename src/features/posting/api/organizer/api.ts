import {
  MANAGED_POSTING_TAB_STATUSES,
  type ManagedPostingStatus,
} from '@/features/posting/types/managedPosting'
import {
  BumpPostingDocument,
  DeletePostingDocument,
  ManagedPostingDetailDocument,
  ManagedPostingSummaryDocument,
  OrganizationPostingsDocument,
  PostingDraftDocument,
  PostingTabCountsDocument,
  PublishPostingDocument,
  SavePostingDraftDocument,
  SendNoticeDocument,
  UpdatePostingDocument,
  type PostingStatus,
  type SavePostingDraftMutationVariables,
  type SendNoticeMutationVariables,
  type UpdatePostingMutationVariables,
} from '@/gql/graphql'
import { requestGraphQL } from '@/lib/graphqlClient'

async function getOrganizationPostings(organizationId: string, status: readonly PostingStatus[]) {
  const data = await requestGraphQL(OrganizationPostingsDocument, {
    organizationId,
    status: [...status],
  })
  return data.organizationPostings.postings
}

async function getManagedPostingSummary(organizationId: string) {
  const data = await requestGraphQL(ManagedPostingSummaryDocument, { organizationId })
  return data.organization
}

async function getPostingTabCounts(
  organizationId: string,
): Promise<Record<ManagedPostingStatus, number>> {
  const { published, draft, closed } = MANAGED_POSTING_TAB_STATUSES
  const data = await requestGraphQL(PostingTabCountsDocument, {
    organizationId,
    published: [...published],
    draft: [...draft],
    closed: [...closed],
  })
  return {
    published: data.published.totalCount,
    draft: data.draft.totalCount,
    closed: data.closed.totalCount,
  }
}

async function bumpPosting(postingId: string) {
  const data = await requestGraphQL(BumpPostingDocument, { id: postingId })
  return data.bumpPosting
}

async function deletePosting(postingId: string) {
  const data = await requestGraphQL(DeletePostingDocument, { id: postingId })
  return data.deletePosting
}

async function getManagedPosting(postingId: string) {
  const data = await requestGraphQL(ManagedPostingDetailDocument, { id: postingId })
  return data.posting
}

async function sendNotice(variables: SendNoticeMutationVariables) {
  const data = await requestGraphQL(SendNoticeDocument, variables)
  return data.sendNotice
}

async function getPostingDraft(postingId: string) {
  const data = await requestGraphQL(PostingDraftDocument, { id: postingId })
  return data.posting
}

// id 없이 저장하면 새 공고 생성
async function savePostingDraft(variables: SavePostingDraftMutationVariables) {
  const data = await requestGraphQL(SavePostingDraftDocument, variables)
  return data.savePostingDraft
}

async function updatePosting(variables: UpdatePostingMutationVariables) {
  const data = await requestGraphQL(UpdatePostingDocument, variables)
  return data.updatePosting
}

async function publishPosting(postingId: string) {
  const data = await requestGraphQL(PublishPostingDocument, { id: postingId })
  return data.publishPosting
}

export {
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
}
