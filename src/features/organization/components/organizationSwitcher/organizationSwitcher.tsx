'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useTransition } from 'react'
import { OrganizationSelector } from '@/components/ui/Gnb/organizationSelector'
import { useCurrentOrganization } from '@/features/organization/hooks/useCurrentOrganization'
import { saveCurrentOrganization } from '@/features/organization/server/saveCurrentOrganization'
import { getNoApprovedOrganizationPath } from '@/features/organization/utils/currentOrganization'
import { COMING_SOON_TOAST, useToast } from '@/providers/toastProvider'
import type { Route } from 'next'

const POSTINGS_ENTRY_PATH = '/manage/postings' satisfies Route

type OrganizationSwitcherProps = {
  savedOrganizationId: string | undefined
}

function OrganizationSwitcher({ savedOrganizationId }: OrganizationSwitcherProps) {
  const router = useRouter()
  const { postingId } = useParams<{ postingId?: string }>()
  const { showToast } = useToast()
  const { meQuery, organizations, currentOrganizationId } =
    useCurrentOrganization(savedOrganizationId)
  const [, startTransition] = useTransition()
  // 헤더가 모든 운영진 화면에 있어 승인 단체 없음 이동을 여기서 한 번만 처리
  const noApprovedOrganizationPath =
    meQuery.isSuccess && currentOrganizationId === null
      ? getNoApprovedOrganizationPath(meQuery.data.memberships)
      : null

  useEffect(() => {
    if (noApprovedOrganizationPath) {
      router.replace(noApprovedOrganizationPath)
    }
  }, [noApprovedOrganizationPath, router])

  function handleOrganizationChange(organizationId: string) {
    if (organizationId === currentOrganizationId) {
      return
    }
    startTransition(async () => {
      await saveCurrentOrganization(organizationId)
      // 공고별 화면은 이전 단체 공고라 모집 관리 첫 화면으로 이동
      if (postingId) {
        router.replace(POSTINGS_ENTRY_PATH)
      }
    })
  }

  // TODO: 새 단체 등록은 createOrganization, 대표 인수는 화면 확정 후 연결
  function showComingSoon() {
    showToast(COMING_SOON_TOAST)
  }

  if (!currentOrganizationId) {
    return null
  }

  return (
    <OrganizationSelector
      organizations={organizations}
      currentOrganizationId={currentOrganizationId}
      onOrganizationChange={handleOrganizationChange}
      onCreateOrganization={showComingSoon}
      onTakeOverRepresentative={showComingSoon}
    />
  )
}

export { OrganizationSwitcher }
