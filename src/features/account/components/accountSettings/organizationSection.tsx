'use client'

import Link from 'next/link'
import PlusIcon from '@/assets/icons/plus.svg'
import RefreshIcon from '@/assets/icons/refresh.svg'
import { Badge } from '@/components/ui/Badge/badge'
import { Button } from '@/components/ui/Button/button'
import { OrganizationLogo } from '@/components/ui/OrganizationLogo/organizationLogo'
import type { AffiliatedOrganization } from '@/features/account/types'
import { ORGANIZATION_NEW_PATH } from '@/features/organization/routes'
import { COMING_SOON_TOAST, useToast } from '@/providers/toastProvider'

type OrganizationSectionProps = {
  organizations: AffiliatedOrganization[]
}

function OrganizationSection({ organizations }: OrganizationSectionProps) {
  const { showToast } = useToast()

  return (
    <section className="flex flex-col gap-gap-l py-padding-m">
      <h2 className="text-headline1 font-semibold text-neutral">소속 단체</h2>
      <ul className="flex flex-col gap-gap-l">
        {organizations.map((organization) => (
          <li key={organization.id} className="flex items-center gap-gap-m">
            <OrganizationLogo name={organization.name} logoUrl={organization.logoUrl} size={46} />
            <div className="flex min-w-0 flex-1 flex-col gap-gap-xs">
              <div className="flex min-w-0 items-center gap-gap-s">
                <p className="min-w-0 truncate text-body2 font-semibold text-neutral">
                  {organization.name}
                </p>
                <Badge tone="brand" variant="weak">
                  {organization.roleLabel}
                </Badge>
              </div>
              <p className="truncate text-label2 text-neutral-subtle">{organization.teamName}</p>
            </div>
          </li>
        ))}
      </ul>
      <hr className="border-neutral-subtle" />
      <div className="flex flex-wrap gap-gap-s">
        <Button asChild variant="tertiary" size="s">
          <Link href={ORGANIZATION_NEW_PATH}>
            <PlusIcon aria-hidden />새 단체 등록
          </Link>
        </Button>
        {/* TODO: MVP 범위 밖, 기존 단체 대표 인수는 추후 연결 */}
        <Button variant="tertiary" size="s" onClick={() => showToast(COMING_SOON_TOAST)}>
          <RefreshIcon aria-hidden />
          기존 단체 대표 인수
        </Button>
      </div>
    </section>
  )
}

export { OrganizationSection }
