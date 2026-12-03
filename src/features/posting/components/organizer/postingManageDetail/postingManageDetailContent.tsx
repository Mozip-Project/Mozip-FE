'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import EditIcon from '@/assets/icons/edit.svg'
import LinkIcon from '@/assets/icons/link.svg'
import { Button } from '@/components/ui/Button/button'
import { Callout } from '@/components/ui/Callout/callout'
import { ErrorState } from '@/components/ui/ErrorState/errorState'
import { PageHeader } from '@/components/ui/PageHeader/pageHeader'
import { useCurrentOrganization } from '@/features/organization/hooks/useCurrentOrganization'
import { useManagedPostingQuery } from '@/features/posting/api/organizer/queries'
import { usePostingLinkCopy } from '@/features/posting/hooks/usePostingLinkCopy'
import { getPostingEditPath } from '@/features/posting/routes'
import { getPostingRecruitmentPhase, toPostingDetail } from '@/features/posting/utils/postingDetail'
import { ApiError } from '@/lib/apiError'
import { PostingDetailCard } from './postingDetailCard'
import { PostingManageDetailSkeleton } from './postingManageDetailSkeleton'
import { PostingNoticeDialog } from './postingNoticeDialog'
import { PostingPreviewCard } from './postingPreviewCard'

const POSTING_NOT_FOUND_CODE = 'POSTING_404'

type PostingManageDetailContentProps = {
  postingId: string
  savedOrganizationId: string | undefined
}

function PostingManageDetailContent({
  postingId,
  savedOrganizationId,
}: PostingManageDetailContentProps) {
  const { meQuery, currentOrganizationId } = useCurrentOrganization(savedOrganizationId)
  const postingQuery = useManagedPostingQuery(postingId)
  const router = useRouter()
  const { copyPostingLink } = usePostingLinkCopy(postingId)
  // 게시 전 공고는 관리할 내용이 없어 공고 작성으로
  const isDraft =
    postingQuery.data?.status === 'DRAFT' &&
    postingQuery.data.organization.id === currentOrganizationId

  useEffect(() => {
    if (isDraft) {
      router.replace(getPostingEditPath(postingId))
    }
  }, [isDraft, postingId, router])

  if (meQuery.isError) {
    return <ErrorState kind="temporary" homeHref="/manage" className="page-min-height" />
  }
  // 소속 단체가 없으면 헤더(OrganizationSwitcher)가 다른 화면으로 이동
  if (meQuery.isSuccess && !currentOrganizationId) {
    return null
  }
  if (postingQuery.isError && !postingQuery.data) {
    const isNotFound =
      postingQuery.error instanceof ApiError && postingQuery.error.code === POSTING_NOT_FOUND_CODE
    if (isNotFound) {
      return <PostingNotFound />
    }
    return <ErrorState kind="temporary" homeHref="/manage" className="page-min-height" />
  }
  if (!currentOrganizationId || !postingQuery.data || isDraft) {
    return <PostingManageDetailSkeleton />
  }

  const posting = postingQuery.data
  // 공개 조회라 다른 단체 공고도 응답, 현재 단체 공고만 관리
  if (posting.organization.id !== currentOrganizationId) {
    return <PostingNotFound />
  }

  const detail = toPostingDetail(posting)
  // D-day는 마지막 조회 시각 기준, 다시 조회(창 복귀 등)할 때마다 갱신
  const phase = getPostingRecruitmentPhase(
    detail.recruitmentStartsAt,
    detail.recruitmentEndsAt,
    new Date(postingQuery.dataUpdatedAt),
  )

  return (
    <div className="flex flex-col gap-gap-xl">
      <PageHeader
        title={detail.title}
        actions={
          <div className="flex items-center gap-gap-m">
            {/* 마감된 공고는 지원자 공고 상세에서 열리지 않아 숨김 */}
            {phase.status !== 'closed' && (
              <Button variant="secondary" size="m" onClick={() => void copyPostingLink()}>
                <LinkIcon aria-hidden />
                링크 복사
              </Button>
            )}
            {/* 서버가 종료된 공고 수정을 거절해 숨김 */}
            {posting.status !== 'ENDED' && (
              <Button variant="secondary" size="m" asChild>
                <Link href={getPostingEditPath(posting.id)}>
                  <EditIcon aria-hidden />
                  공고 수정
                </Link>
              </Button>
            )}
            <PostingNoticeDialog
              postingId={posting.id}
              postingTitle={detail.title}
              organizationName={detail.organization.name}
              applicantCount={posting.applicationCount}
            />
          </div>
        }
      />
      <div className="flex flex-col gap-gap-m">
        <Callout
          tone="informative"
          title="모집이 연장되면 공고 일정을 직접 수정하고 지원자에게 공지로 알려주세요"
        />
        <div className="flex flex-col gap-gap-l desktop:flex-row desktop:items-start">
          <PostingDetailCard detail={detail} phase={phase} />
          <PostingPreviewCard detail={detail} phase={phase} />
        </div>
      </div>
    </div>
  )
}

function PostingNotFound() {
  return (
    <>
      <h1 className="sr-only">공고 관리</h1>
      <ErrorState kind="notFound" homeHref="/manage" className="page-min-height" />
    </>
  )
}

export { PostingManageDetailContent }
