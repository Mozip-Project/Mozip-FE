import { BackLink } from '@/components/ui/BackLink/backLink'
import { ErrorState, type ErrorStateKind } from '@/components/ui/ErrorState/errorState'
import type { Route } from 'next'

const SKELETON_ROW_KEYS = ['first', 'second', 'third', 'fourth']

// TODO: 불러오는 중 화면 디자이너 확인, 지금은 머리글·탭·점수 표 자리만
function ApplicantOpinionsSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-gap-xl">
      <span className="sr-only">운영진 의견을 불러오는 중</span>
      <div aria-hidden className="flex animate-skeleton-delayed-show flex-col gap-gap-xl">
        <span className="skeleton-bar h-5 w-24 rounded-xs" />
        <div className="flex items-center justify-between gap-gap-xl">
          <div className="flex items-center gap-gap-l">
            <span className="skeleton-bar size-12 rounded-full" />
            <span className="skeleton-bar h-9 w-40 rounded-xs" />
          </div>
          <span className="skeleton-bar h-10 w-59 rounded-s" />
        </div>
        <span className="skeleton-bar h-12 w-60 rounded-xs" />
        <div className="flex flex-col gap-gap-xs">
          {SKELETON_ROW_KEYS.map((key) => (
            <span key={key} className="skeleton-bar h-11 w-full rounded-xs" />
          ))}
        </div>
      </div>
    </div>
  )
}

type ApplicantOpinionsLoadErrorProps = {
  backHref: Route
  kind: ErrorStateKind
}

// 보던 취합 조건으로 돌아가도록 뒤로 가기 유지
function ApplicantOpinionsLoadError({ backHref, kind }: ApplicantOpinionsLoadErrorProps) {
  return (
    <div className="flex page-min-height flex-col gap-gap-l">
      <h1 className="sr-only">운영진 의견</h1>
      <BackLink href={backHref} label="서류 평가 취합" className="self-start" />
      <ErrorState kind={kind} homeHref="/manage" className="flex-1" />
    </div>
  )
}

export { ApplicantOpinionsLoadError, ApplicantOpinionsSkeleton }
