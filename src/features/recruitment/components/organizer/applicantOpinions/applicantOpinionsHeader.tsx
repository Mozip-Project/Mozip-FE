import { Avatar } from '@/components/ui/Avatar/avatar'
import { BackLink } from '@/components/ui/BackLink/backLink'
import { Badge } from '@/components/ui/Badge/badge'
import {
  DocumentResultBadge,
  DocumentResultSelector,
} from '@/features/recruitment/components/organizer/documentResultControls'
import type { DocumentResult } from '@/features/recruitment/types/documentResult'
import type { Route } from 'next'

type ApplicantOpinionsHeaderProps = {
  // 취합에서 보던 조건 그대로 돌아감
  backHref: Route
  name: string
  photoUrl: string | null
  positionName: string | null
  rank: number | null
  applicantCount: number
  averageScore: number | null
  result: DocumentResult | null
  isResultConfirmed: boolean
  // 서류 평가 단계 전이거나 운영진 전원이 평가하기 전에는 결과를 고를 수 없음
  isResultLocked: boolean
  onResultChange: (result: DocumentResult) => void
}

function ApplicantOpinionsHeader({
  backHref,
  name,
  photoUrl,
  positionName,
  rank,
  applicantCount,
  averageScore,
  result,
  isResultConfirmed,
  isResultLocked,
  onResultChange,
}: ApplicantOpinionsHeaderProps) {
  const rankLabel = rank === null ? '순위 –' : `${rank}위 / ${applicantCount}명`
  const averageLabel = averageScore?.toFixed(1) ?? '–'

  return (
    <header className="flex flex-col gap-gap-l">
      <BackLink href={backHref} label="서류 평가 취합" className="self-start" />
      <div className="flex items-center justify-between gap-gap-xl">
        <div className="flex min-w-0 items-center gap-gap-l">
          <Avatar size={48} src={photoUrl} />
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
              {rankLabel} · 평균 {averageLabel}
            </p>
          </div>
        </div>
        {isResultConfirmed ? (
          result && (
            <p className="flex shrink-0 items-center gap-gap-s">
              <span className="text-label2 font-medium text-neutral-subtle">최종 결과</span>
              <DocumentResultBadge
                result={result}
                className="h-8 rounded-m px-padding-s text-label1"
              />
            </p>
          )
        ) : (
          <DocumentResultSelector
            aria-label={`${name} 최종 결과`}
            value={isResultLocked ? null : result}
            disabled={isResultLocked}
            onValueChange={onResultChange}
            className="shrink-0"
          />
        )}
      </div>
    </header>
  )
}

export { ApplicantOpinionsHeader }
