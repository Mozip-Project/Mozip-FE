'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import stickerDeadline from '@/assets/images/stickerDeadline.svg'
import { Button } from '@/components/ui/Button/button'
import { ErrorState } from '@/components/ui/ErrorState/errorState'
import { useMyOrganizationReviewsQuery } from '@/features/organization/api/organizer/queries'
import { ORGANIZATION_START_PATH } from '@/features/organization/routes'
import {
  findPendingOrganization,
  toReviewSummaryRows,
} from '@/features/organization/utils/organizationReview'
import { cn } from '@/lib/utils'
import type { Route } from 'next'

const APPLICANT_HOME_PATH = '/' satisfies Route

function OrganizationPending() {
  const router = useRouter()
  const { data: memberships, isError, refetch } = useMyOrganizationReviewsQuery()
  const pendingOrganization = memberships ? findPendingOrganization(memberships) : null
  const hasNoPending = memberships !== undefined && pendingOrganization === null

  // 심사 중인 단체가 없으면 등록 시작 화면으로
  // TODO: 승인·반려 뒤 이 주소로 들어온 경우의 화면 기획 확인 필요
  useEffect(() => {
    if (hasNoPending) {
      router.replace(ORGANIZATION_START_PATH)
    }
  }, [hasNoPending, router])

  if (isError) {
    return <ErrorState kind="temporary" onRetry={() => void refetch()} />
  }
  // TODO: 불러오는 중 화면 디자인 확인 필요
  if (!pendingOrganization) {
    return <div aria-busy className="min-h-60" />
  }

  return (
    <section className="mx-auto flex w-full max-w-form flex-col gap-gap-xl">
      {/* Figma 원본 105 스티커를 88로 줄여 사용 */}
      <Image src={stickerDeadline} alt="" width={88} height={88} />
      <div className="flex flex-col gap-gap-s">
        <h1 className="text-title3 font-bold text-neutral">단체 인증을 심사 중이에요</h1>
        {/* TODO: 심사 기간·결과 안내 방식 기획 확인 필요 */}
        <p className="text-body2 text-neutral-muted">
          보통 1~2일 걸려요. 결과는 메일로 알려 드려요.
        </p>
      </div>
      <dl className="flex flex-col gap-gap-m rounded-l bg-neutral-weak p-padding-l">
        {toReviewSummaryRows(pendingOrganization).map(({ label, value, isPositive }) => (
          <div key={label} className="flex items-start justify-between gap-gap-m">
            <dt className="shrink-0 text-label2 font-normal text-neutral-subtle">{label}</dt>
            {/* 30자 이름·긴 메일은 넘치지 않게 줄바꿈, Figma에 규칙이 없어 디자이너 확인 필요 */}
            <dd
              className={cn(
                'min-w-0 text-right text-label1 font-medium wrap-anywhere',
                isPositive ? 'text-positive' : 'text-neutral',
              )}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <Button asChild className="w-full">
        <Link href={APPLICANT_HOME_PATH}>지원자 모드로 둘러보기</Link>
      </Button>
    </section>
  )
}

export { OrganizationPending }
