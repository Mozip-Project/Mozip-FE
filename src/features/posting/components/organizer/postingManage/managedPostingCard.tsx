import Link from 'next/link'
import { Button } from '@/components/ui/Button/button'
import { ComingSoonButton } from '@/features/posting/components/comingSoonButton'
import { getPostingManageDetailPath } from '@/features/posting/routes'
import type { ManagedPosting } from '@/features/posting/types'
import { DraftPostingMenu } from './draftPostingMenu'
import { RecruitmentStageGuide } from './recruitmentStageGuide'
import { RecruitmentStepper } from './recruitmentStepper'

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

export { ManagedPostingCard }
