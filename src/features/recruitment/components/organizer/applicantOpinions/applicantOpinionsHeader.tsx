import { Avatar } from '@/components/ui/Avatar/avatar'
import { BackLink } from '@/components/ui/BackLink/backLink'
import { Badge } from '@/components/ui/Badge/badge'
import type { DocumentResult } from '@/features/recruitment/types'
import { getDocumentResultPath } from '@/features/recruitment/utils/recruitmentRoutes'
import { DocumentResultSelector } from '../documentResult/documentResultControls'

type ApplicantOpinionsHeaderProps = {
  postingId: string
  name: string
  positionName: string | null
  rank: number | null
  totalCount: number
  averageScore: number
  result: DocumentResult | null
  // 운영진 전원이 평가하기 전에는 보류로 고정
  isResultLocked: boolean
  onResultChange: (result: DocumentResult) => void
}

function ApplicantOpinionsHeader({
  postingId,
  name,
  positionName,
  rank,
  totalCount,
  averageScore,
  result,
  isResultLocked,
  onResultChange,
}: ApplicantOpinionsHeaderProps) {
  const rankLabel = rank === null ? '순위 –' : `${rank}위 / ${totalCount}명`

  return (
    <header className="flex flex-col gap-gap-l">
      <BackLink
        href={getDocumentResultPath(postingId)}
        label="서류 평가 취합"
        className="self-start"
      />
      <div className="flex items-center justify-between gap-gap-xl">
        <div className="flex min-w-0 items-center gap-gap-l">
          <Avatar size={48} />
          <div className="flex min-w-0 items-center gap-gap-m">
            <div className="flex min-w-0 items-center gap-gap-s">
              <h1 className="truncate text-title3 font-bold text-neutral">{name}</h1>
              {positionName && (
                <Badge tone="neutral" variant="weak">
                  {positionName}
                </Badge>
              )}
            </div>
            <p className="shrink-0 text-label1 font-medium text-neutral-subtle">
              {rankLabel} · 평균 {averageScore.toFixed(1)}
            </p>
          </div>
        </div>
        <DocumentResultSelector
          aria-label={`${name} 최종 결과`}
          value={isResultLocked ? 'hold' : result}
          disabled={isResultLocked}
          onValueChange={onResultChange}
          className="shrink-0"
        />
      </div>
    </header>
  )
}

export { ApplicantOpinionsHeader }
