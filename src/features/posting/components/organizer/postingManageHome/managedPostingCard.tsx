import Link from 'next/link'
import { Badge } from '@/components/ui/Badge/badge'
import { Button } from '@/components/ui/Button/button'
import { Stepper, type StepperStep } from '@/components/ui/Stepper/stepper'
import { SummaryBar } from '@/components/ui/SummaryBar/summaryBar'
import { ComingSoonButton } from '@/features/posting/components/comingSoonButton'
import { getPostingManageDetailPath, getPostingEditPath } from '@/features/posting/routes'
import {
  type RecruitmentProgress,
  type ManagedPosting,
  type RecruitmentStage,
} from '@/features/posting/types/managedPosting'
import {
  getRecruitmentStageGuideMessage,
  getRecruitmentSteps,
} from '@/features/posting/utils/recruitmentStage'
import {
  getApplicantManagementPath,
  getDocumentReviewPath,
  getResultNoticePath,
} from '@/features/recruitment/routes'
import { DraftPostingMenu } from './draftPostingMenu'
import type { Route } from 'next'

const STAGE_ACTION_LABEL = {
  posting: '공고 이어서 작성하기',
  application: '지원자 확인하기',
  documentReview: '서류 평가 이어하기',
  documentResult: '서류 결과 안내하기',
  finalResult: '최종 결과 안내하기',
} satisfies Record<RecruitmentStage, string>

type ManagedPostingCardProps = {
  posting: ManagedPosting
}

function ManagedPostingCard({ posting }: ManagedPostingCardProps) {
  const { id, title, progress } = posting
  // 종료된 공고는 다음 할 일이 없어 안내 바 제외
  const hasNextAction = posting.status !== 'closed'

  return (
    <article className="flex flex-col gap-5 rounded-l border border-neutral-weak bg-layer-default p-padding-xl">
      <header className="flex min-h-10 items-center gap-gap-m">
        <h2 className="min-w-0 flex-1 text-heading2 font-bold break-words break-keep text-neutral">
          {title}
        </h2>
        <ManagedPostingActions posting={posting} />
      </header>
      <RecruitmentStepper progress={progress} />
      {hasNextAction && <RecruitmentStageGuide postingId={id} title={title} progress={progress} />}
    </article>
  )
}

function ManagedPostingActions({ posting }: ManagedPostingCardProps) {
  const { id, title } = posting

  switch (posting.status) {
    case 'published':
      return (
        <div className="flex shrink-0 items-center gap-gap-xs">
          {/* TODO: 서버에 bumpPosting·bumpRank가 생기면 최신순 순위와 PostingUpDialog로 교체 */}
          {posting.canUp && (
            <ComingSoonButton variant="brand" size="s" aria-label={`${title} UP하기`}>
              UP하기
            </ComingSoonButton>
          )}
          <Button asChild variant="secondary" size="s">
            <Link href={getPostingManageDetailPath(id)} aria-label={`${title} 관리하기`}>
              관리하기
            </Link>
          </Button>
        </div>
      )
    case 'draft':
      return <DraftPostingMenu postingId={id} title={title} />
    case 'closed':
      // Figma 기준 종료된 공고는 동작 없음
      return null
  }
}

type RecruitmentStepperProps = {
  progress: RecruitmentProgress
}

function RecruitmentStepper({ progress }: RecruitmentStepperProps) {
  const steps = getRecruitmentSteps(progress).map(
    ({ stage, label, status, dateLabel }): StepperStep => {
      const isDraft = stage === 'posting' && status === 'current'

      return {
        id: stage,
        label,
        status,
        description: dateLabel,
        badge: isDraft && (
          <Badge tone="critical" variant="weak">
            작성 중
          </Badge>
        ),
      }
    },
  )

  return <Stepper label="모집 단계" steps={steps} />
}

function getStageActionHref(stage: RecruitmentStage, postingId: string): Route {
  switch (stage) {
    case 'posting':
      return getPostingEditPath(postingId)
    case 'application':
      return getApplicantManagementPath(postingId)
    case 'documentReview':
      return getDocumentReviewPath(postingId)
    // 면접 없는 모집은 서류 결과가 곧 최종 결과라 같은 안내 화면
    case 'documentResult':
    case 'finalResult':
      return getResultNoticePath(postingId)
  }
}

type RecruitmentStageGuideProps = {
  postingId: string
  // 카드마다 반복되는 버튼 이름 구분용
  title: string
  progress: RecruitmentProgress
}

function RecruitmentStageGuide({ postingId, title, progress }: RecruitmentStageGuideProps) {
  const { stage } = progress
  const actionLabel = STAGE_ACTION_LABEL[stage]
  const actionHref = getStageActionHref(stage, postingId)
  const accessibleActionLabel = `${title} ${actionLabel}`
  // TODO: 지원자·평가 화면(recruitment) 실서버 연결 후 막기 해제, 이어서 작성하기만 연결됨
  const isComingSoon = stage !== 'posting'

  return (
    <SummaryBar
      status="ready"
      shouldAnnounce={false}
      className="border-0 bg-neutral-weak shadow-none"
      actions={
        isComingSoon ? (
          <ComingSoonButton variant="secondary" size="m" aria-label={accessibleActionLabel}>
            {actionLabel}
          </ComingSoonButton>
        ) : (
          <Button asChild variant="secondary" size="m">
            <Link href={actionHref} aria-label={accessibleActionLabel}>
              {actionLabel}
            </Link>
          </Button>
        )
      }
    >
      {getRecruitmentStageGuideMessage(progress)}
    </SummaryBar>
  )
}

export { ManagedPostingCard }
