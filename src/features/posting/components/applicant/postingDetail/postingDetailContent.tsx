import { notFound, unstable_rethrow } from 'next/navigation'
import { connection } from 'next/server'
import { BackLink } from '@/components/ui/BackLink/backLink'
import { Badge } from '@/components/ui/Badge/badge'
import { Button } from '@/components/ui/Button/button'
import { ErrorState } from '@/components/ui/ErrorState/errorState'
import { ScrollToTopButton } from '@/components/ui/ScrollToTopButton/scrollToTopButton'
import { getPostingDetail } from '@/features/posting/api/applicant/api'
import { PostingSummary } from '@/features/posting/components/postingDetailSections/postingSummary'
import { getPostingRecruitmentPhase, toPostingDetail } from '@/features/posting/utils/postingDetail'
import { getRecruitmentStatusBadgeProps } from '@/features/posting/utils/scheduleBadge'
import { ApiError } from '@/lib/apiError'
import { HEADER_APPLY_CTA_ID, PostingApplyBar } from './postingApplyBar'
import { PostingApplyButton } from './postingApplyButton'
import { PostingBottomCta } from './postingBottomCta'
import { PostingDetailTabs } from './postingDetailTabs'
import { PostingReportPrompt } from './postingReportPrompt'
import type { ComponentProps } from 'react'

const POSTING_NOT_FOUND_CODE = 'POSTING_404'
// Figma 모바일 본문 좌우 20px = page-padding 16px + 4px
const CONTENT_CLASS_NAME = 'mx-auto flex max-w-195 flex-col gap-gap-xl max-tablet:px-1'

type PostingDetailContentProps = {
  params: Promise<{ postingId: string }>
  backLink: ComponentProps<typeof BackLink>
  // 마감 공고는 내 지원 경로에서만 열람
  canViewClosed: boolean
}

async function PostingDetailContent({
  params,
  backLink,
  canViewClosed,
}: PostingDetailContentProps) {
  const { postingId } = await params
  // D-day를 prerender 시점이 아닌 요청 시점 기준으로 계산
  await connection()
  const posting = await getPostingDetailOrNull(postingId)

  if (!posting) {
    return (
      <>
        <h1 className="sr-only">공고 상세</h1>
        <ErrorState kind="temporary" homeHref="/" className="page-min-height" />
      </>
    )
  }

  const now = new Date()
  const detail = toPostingDetail(posting)
  const phase = getPostingRecruitmentPhase(
    detail.recruitmentStartsAt,
    detail.recruitmentEndsAt,
    now,
  )

  if (phase.status === 'closed' && !canViewClosed) {
    notFound()
  }

  const canReport = phase.status !== 'closed'
  const positionIds = detail.positions.map(({ id }) => id)

  return (
    <>
      <div className={CONTENT_CLASS_NAME}>
        <div className="flex flex-col gap-gap-xl">
          <header className="flex flex-col gap-gap-xl">
            <BackLink {...backLink} className="max-tablet:hidden" />
            <div className="flex items-center gap-gap-xl">
              {/* 모바일은 Figma 대로 모집 상태 배지를 제목 위에 */}
              <div className="flex min-w-0 flex-1 flex-col-reverse items-start gap-gap-s break-words break-keep tablet:flex-row tablet:items-center tablet:gap-gap-m">
                <h1 className="min-w-0 text-heading2 font-bold text-neutral tablet:text-title3">
                  {detail.title}
                </h1>
                <Badge {...getRecruitmentStatusBadgeProps(phase)} className="shrink-0" />
              </div>
              <div id={HEADER_APPLY_CTA_ID} className="shrink-0 max-tablet:hidden">
                {phase.status === 'open' ? (
                  <PostingApplyButton postingId={postingId} positionIds={positionIds} />
                ) : (
                  <Button size="m" disabled>
                    {phase.status === 'upcoming' ? '모집 예정' : '지원하기'}
                  </Button>
                )}
              </div>
            </div>
          </header>

          <PostingSummary detail={detail} />

          <PostingDetailTabs
            detail={detail}
            now={now}
            footer={
              canReport && <PostingReportPrompt postingId={postingId} postingTitle={detail.title} />
            }
          />
        </div>

        {phase.status === 'open' && detail.recruitmentEndsAt && (
          <PostingApplyBar
            postingId={postingId}
            positionIds={positionIds}
            title={detail.title}
            recruitmentEndsAt={detail.recruitmentEndsAt}
            phase={phase}
          />
        )}
      </div>

      <PostingBottomCta>
        {/* 모바일 하단 지원 바 바로 위, 바와 함께 태블릿 이상에서 숨김 */}
        <ScrollToTopButton className="absolute right-5 bottom-full mb-4" />
        {phase.status === 'open' ? (
          <PostingApplyButton
            postingId={postingId}
            positionIds={positionIds}
            size="l"
            className="w-full"
          />
        ) : (
          <Button disabled className="w-full">
            {phase.status === 'upcoming' ? '모집 예정' : '모집 마감'}
          </Button>
        )}
      </PostingBottomCta>
    </>
  )
}

async function getPostingDetailOrNull(postingId: string) {
  try {
    return await getPostingDetail(postingId)
  } catch (error) {
    unstable_rethrow(error)
    if (error instanceof ApiError && error.code === POSTING_NOT_FOUND_CODE) {
      notFound()
    }
    console.error(error)
    return null
  }
}

export { PostingDetailContent }
