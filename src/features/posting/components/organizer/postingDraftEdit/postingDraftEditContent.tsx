'use client'

import FileTextIcon from '@/assets/icons/fileText.svg'
import { EmptyState } from '@/components/ui/EmptyState/emptyState'
import { ErrorState } from '@/components/ui/ErrorState/errorState'
import { PageHeader } from '@/components/ui/PageHeader/pageHeader'
import { useCurrentOrganization } from '@/features/organization/hooks/useCurrentOrganization'
import { usePostingDraftQuery } from '@/features/posting/api/organizer/queries'
import {
  getSavedPositions,
  toPostingCreateValues,
} from '@/features/posting/utils/postingDraftValues'
import { ApiError } from '@/lib/apiError'
import { PostingCreateForm } from '../postingCreate/postingCreateForm'

const POSTING_NOT_FOUND_CODE = 'POSTING_404'

type PostingDraftEditContentProps = {
  postingId: string
  savedOrganizationId: string | undefined
}

// 저장된 작성 중 공고를 불러와 입력을 마치지 못한 첫 단계부터 이어서 작성
function PostingDraftEditContent({ postingId, savedOrganizationId }: PostingDraftEditContentProps) {
  const { meQuery, currentOrganizationId } = useCurrentOrganization(savedOrganizationId)
  const draftQuery = usePostingDraftQuery(postingId)

  // 재조회 실패는 이전 단체 정보로 폼 유지
  if (meQuery.isError && !meQuery.data) {
    return <ErrorState kind="temporary" homeHref="/manage" className="page-min-height" />
  }
  // 소속 단체가 없으면 헤더(OrganizationSwitcher)가 다른 화면으로 이동
  if (meQuery.isSuccess && !currentOrganizationId) {
    return null
  }
  if (draftQuery.isError && !draftQuery.data) {
    const isNotFound =
      draftQuery.error instanceof ApiError && draftQuery.error.code === POSTING_NOT_FOUND_CODE
    if (isNotFound) {
      return <PostingDraftNotFound />
    }
    return <ErrorState kind="temporary" homeHref="/manage" className="page-min-height" />
  }
  if (!currentOrganizationId || !draftQuery.data) {
    return <PageHeader title="공고 작성" />
  }

  const posting = draftQuery.data
  if (posting.organization.id !== currentOrganizationId) {
    return <PostingDraftNotFound />
  }
  // 서버는 작성 중 공고만 저장 가능
  if (posting.status !== 'DRAFT') {
    return <PostingDraftUnavailable title="이미 게시된 공고예요" />
  }

  return (
    <PostingCreateForm
      hasInterview={posting.hasInterview}
      savedOrganizationId={savedOrganizationId}
      defaultValues={toPostingCreateValues(posting)}
      savedDraft={{
        id: posting.id,
        positions: getSavedPositions(posting),
        updatedAt: posting.updatedAt,
      }}
    />
  )
}

function PostingDraftNotFound() {
  return (
    <>
      <h1 className="sr-only">공고 작성</h1>
      <ErrorState kind="notFound" homeHref="/manage" className="page-min-height" />
    </>
  )
}

// TODO: 게시된 공고 안내 디자인 확인 필요
function PostingDraftUnavailable({ title }: { title: string }) {
  return (
    <div className="flex flex-col gap-gap-xl">
      <h1 className="sr-only">공고 작성</h1>
      <EmptyState icon={<FileTextIcon className="size-7" />} title={title} />
    </div>
  )
}

export { PostingDraftEditContent }
