import FileTextIcon from '@/assets/icons/fileText.svg'
import { BackLink } from '@/components/ui/BackLink/backLink'
import { EmptyState } from '@/components/ui/EmptyState/emptyState'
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
  description?: string
}

// TODO: 조회 실패 화면 디자이너 확인, 지금은 서류 평가하기 지원서 조회 실패와 같은 모양
function ApplicantOpinionsLoadError({ backHref, description }: ApplicantOpinionsLoadErrorProps) {
  return (
    <div className="flex flex-col gap-gap-l">
      <BackLink href={backHref} label="서류 평가 취합" className="self-start" />
      <div role="alert">
        <EmptyState
          icon={<FileTextIcon className="size-7" />}
          title="조회에 실패했어요"
          description={description}
          className="rounded-none border-0"
        />
      </div>
    </div>
  )
}

export { ApplicantOpinionsLoadError, ApplicantOpinionsSkeleton }
