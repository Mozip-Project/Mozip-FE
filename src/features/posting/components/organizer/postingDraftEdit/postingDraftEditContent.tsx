'use client'

import { useRouter } from 'next/navigation'
import FileTextIcon from '@/assets/icons/fileText.svg'
import { EmptyState } from '@/components/ui/EmptyState/emptyState'
import { ErrorState } from '@/components/ui/ErrorState/errorState'
import { useCurrentOrganization } from '@/features/organization/hooks/useCurrentOrganization'
import { usePostingDraftQuery } from '@/features/posting/api/organizer/queries'
import {
  getSavedPositions,
  toPostingCreateValues,
} from '@/features/posting/utils/postingDraftValues'
import { ApiError } from '@/lib/apiError'
import { PostingDraftEditSkeleton } from './postingDraftEditSkeleton'
import { PublishedPostingEditForm } from './publishedPostingEditForm'
import { PostingCreateForm } from '../postingCreate/postingCreateForm'

const POSTING_NOT_FOUND_CODE = 'POSTING_404'

type PostingDraftEditContentProps = {
  postingId: string
  savedOrganizationId: string | undefined
}

// 작성 중 공고는 입력을 마치지 못한 첫 단계부터 이어서 작성
// 게시된 공고는 공고 정보, 모집 일정만 수정
function PostingDraftEditContent({ postingId, savedOrganizationId }: PostingDraftEditContentProps) {
  const { meQuery, currentOrganizationId } = useCurrentOrganization(savedOrganizationId)
  const draftQuery = usePostingDraftQuery(postingId)
  const { bfcacheId } = useRouter()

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
  // 작성 중, 게시된 공고에 따라 제목이 달라 불러오기 전에는 제목 없이 표시
  if (!currentOrganizationId || !draftQuery.data) {
    return <PostingDraftEditSkeleton />
  }

  const posting = draftQuery.data
  if (posting.organization.id !== currentOrganizationId) {
    return <PostingDraftNotFound />
  }
  if (posting.status === 'ENDED') {
    return <PostingDraftUnavailable title="종료된 공고는 수정할 수 없어요" />
  }
  if (posting.status !== 'DRAFT') {
    // Next 화면 보존 대응, 링크로 들어오면 첫 단계부터 새로 시작하고 뒤로가기는 입력 유지
    return (
      <PublishedPostingEditForm
        key={bfcacheId}
        postingId={posting.id}
        hasInterview={posting.hasInterview}
        recruitStartAt={posting.recruitStartAt}
        recruitEndAt={posting.recruitEndAt}
        savedOrganizationId={savedOrganizationId}
        defaultValues={toPostingCreateValues(posting)}
      />
    )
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

// TODO: 종료된 공고 안내 디자인 확인 필요
function PostingDraftUnavailable({ title }: { title: string }) {
  return (
    <div className="flex flex-col gap-gap-xl">
      <h1 className="sr-only">공고 작성</h1>
      <EmptyState icon={<FileTextIcon className="size-7" />} title={title} />
    </div>
  )
}

export { PostingDraftEditContent }
