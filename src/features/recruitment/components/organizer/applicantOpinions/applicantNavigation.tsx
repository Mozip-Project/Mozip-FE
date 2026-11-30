import Link from 'next/link'
import ChevronLeftIcon from '@/assets/icons/chevronLeft.svg'
import ChevronRightIcon from '@/assets/icons/chevronRight.svg'
import { Button } from '@/components/ui/Button/button'
import type { Route } from 'next'
import type { ReactNode } from 'react'

type ApplicantNavigationProps = {
  // 보던 목록에 없으면 null
  order: number | null
  totalCount: number
  // 처음·마지막 지원자면 null이라 비활성
  previousHref: Route | null
  nextHref: Route | null
}

function ApplicantNavigation({
  order,
  totalCount,
  previousHref,
  nextHref,
}: ApplicantNavigationProps) {
  return (
    <nav aria-label="지원자 이동" className="flex items-center justify-between gap-gap-s">
      <ApplicantLink href={previousHref}>
        <ChevronLeftIcon aria-hidden />
        이전 지원자
      </ApplicantLink>
      <p className="text-label1 font-medium text-neutral-subtle">
        {order ?? '–'} / {totalCount}
      </p>
      <ApplicantLink href={nextHref}>
        다음 지원자
        <ChevronRightIcon aria-hidden />
      </ApplicantLink>
    </nav>
  )
}

function ApplicantLink({ href, children }: { href: Route | null; children: ReactNode }) {
  if (!href) {
    return (
      <Button variant="secondary" size="m" disabled>
        {children}
      </Button>
    )
  }

  return (
    <Button asChild variant="secondary" size="m">
      <Link href={href}>{children}</Link>
    </Button>
  )
}

export { ApplicantNavigation }
