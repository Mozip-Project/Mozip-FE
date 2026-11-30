import Link from 'next/link'
import ChevronLeftIcon from '@/assets/icons/chevronLeft.svg'
import ChevronRightIcon from '@/assets/icons/chevronRight.svg'
import { Button } from '@/components/ui/Button/button'
import { getApplicantOpinionsPath } from '@/features/recruitment/utils/recruitmentRoutes'
import type { ReactNode } from 'react'

type ApplicantNavigationProps = {
  postingId: string
  order: number
  totalCount: number
  previousApplicantId: string | null
  nextApplicantId: string | null
}

function ApplicantNavigation({
  postingId,
  order,
  totalCount,
  previousApplicantId,
  nextApplicantId,
}: ApplicantNavigationProps) {
  return (
    <nav aria-label="지원자 이동" className="flex items-center justify-between gap-gap-s">
      <ApplicantLink postingId={postingId} applicantId={previousApplicantId}>
        <ChevronLeftIcon aria-hidden />
        이전 지원자
      </ApplicantLink>
      <p className="text-label1 font-medium text-neutral-subtle">
        {order} / {totalCount}
      </p>
      <ApplicantLink postingId={postingId} applicantId={nextApplicantId}>
        다음 지원자
        <ChevronRightIcon aria-hidden />
      </ApplicantLink>
    </nav>
  )
}

type ApplicantLinkProps = {
  postingId: string
  // 처음·마지막 지원자면 null이라 비활성
  applicantId: string | null
  children: ReactNode
}

function ApplicantLink({ postingId, applicantId, children }: ApplicantLinkProps) {
  if (!applicantId) {
    return (
      <Button variant="secondary" size="m" disabled>
        {children}
      </Button>
    )
  }

  return (
    <Button asChild variant="secondary" size="m">
      <Link href={getApplicantOpinionsPath(postingId, applicantId)}>{children}</Link>
    </Button>
  )
}

export { ApplicantNavigation }
