'use client'

import Image from 'next/image'
import Link from 'next/link'
import CheckIcon from '@/assets/icons/check.svg'
import stickerParty from '@/assets/images/stickerParty.svg'
import { Badge } from '@/components/ui/Badge/badge'
import { Button } from '@/components/ui/Button/button'
import { ErrorState } from '@/components/ui/ErrorState/errorState'
import { useOrganizationOpeningQuery } from '@/features/organization/api/queries'
import { withSubjectParticle } from '@/utils/text'
import type { Route } from 'next'

// Figma 5460:113412, 첫 가입 단체 혜택(주석 5460:113503)
const FREE_TRIAL_BENEFITS = [
  '면접 타임테이블 자동 생성',
  '면접관 평가 취합',
  '최종 결과 일괄 안내',
  'UP하기 3회 지급 (공고 상단 재노출)',
] as const
const ORGANIZATION_PROFILE_PATH = '/manage/organization' satisfies Route

type OrganizationOpeningProps = {
  organizationId: string
}

// 승인 후 운영진 홈에서 프로필 설정을 마칠 때까지 보여 주는 개설 완료 안내
// 버튼을 누르기 전 새로고침해도 다시 보이도록 화면이 뜰 때는 본 것으로 기록하지 않음
// TODO: 단체 프로필 설정 화면의 "저장하고 시작하기"에서 markApprovalNoticeSeen 호출
function OrganizationOpening({ organizationId }: OrganizationOpeningProps) {
  const { data: organization, isError, refetch } = useOrganizationOpeningQuery(organizationId)

  if (isError) {
    return <ErrorState kind="temporary" onRetry={() => void refetch()} />
  }
  // TODO: 불러오는 중 화면 디자인 확인 필요
  if (!organization) {
    return <div aria-busy className="min-h-60" />
  }

  // 무료 체험은 첫 가입 단체에만 있어 두 번째 단체부터는 혜택 안내를 빼고 보여 줌
  // TODO: 두 번째 단체 화면 디자인 확인 필요
  const hasFreeTrial = organization.trialEndsAt !== null

  return (
    <section className="mx-auto flex w-full max-w-form flex-col gap-gap-xl">
      {/* Figma 원본 105 스티커를 88로 줄여 사용 */}
      <Image src={stickerParty} alt="" width={88} height={88} />
      <div className="flex flex-col gap-gap-s">
        <h1 className="text-title3 font-bold text-neutral">
          {withSubjectParticle(organization.name)} 개설됐어요
        </h1>
        {hasFreeTrial && (
          <p className="text-body2 text-neutral-muted">첫 가입 단체에는 무료 체험을 드려요.</p>
        )}
      </div>
      {hasFreeTrial && (
        <div className="flex flex-col items-start gap-gap-m rounded-l bg-neutral-weak p-padding-l">
          <Badge tone="brand" variant="weak">
            첫 가입 무료 체험
          </Badge>
          <ul className="flex flex-col gap-gap-m">
            {FREE_TRIAL_BENEFITS.map((benefit) => (
              <li
                key={benefit}
                className="flex items-center gap-gap-s text-label1 font-medium text-neutral"
              >
                <CheckIcon aria-hidden className="size-4 shrink-0 text-brand" />
                {benefit}
              </li>
            ))}
          </ul>
        </div>
      )}
      <Button asChild className="w-full">
        <Link href={ORGANIZATION_PROFILE_PATH}>단체 프로필 설정하기</Link>
      </Button>
    </section>
  )
}

export { OrganizationOpening }
