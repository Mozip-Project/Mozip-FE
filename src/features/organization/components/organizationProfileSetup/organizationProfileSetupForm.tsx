'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Button } from '@/components/ui/Button/button'
import { useMarkApprovalNoticeSeenMutation } from '@/features/organization/api/queries'
import { OrganizationProfileFields } from '@/features/organization/components/organizationProfile/organizationProfileFields'
import { useOrganizationProfileForm } from '@/features/organization/hooks/useOrganizationProfileForm'
import { useOrganizationProfileSave } from '@/features/organization/hooks/useOrganizationProfileSave'
import type { OrganizationProfileFieldsFragment } from '@/gql/graphql'
import { useToast } from '@/providers/toastProvider'
import type { Route } from 'next'

const MANAGE_HOME_PATH = '/manage' satisfies Route

type OrganizationProfileSetupFormProps = {
  // 단체가 바뀌면 호출부에서 key로 폼을 새로 만듦
  organization: OrganizationProfileFieldsFragment
}

// Figma 5460:114619, 승인 후 개설 완료 안내에서 들어오는 첫 프로필 설정
function OrganizationProfileSetupForm({ organization }: OrganizationProfileSetupFormProps) {
  const router = useRouter()
  const { showToast } = useToast()
  const { mutateAsync: markApprovalNoticeSeen } = useMarkApprovalNoticeSeenMutation()
  // 홈으로 이동하는 동안 다시 저장하지 않도록 잠금
  const [isLeaving, setIsLeaving] = useState(false)
  const form = useOrganizationProfileForm(organization)
  const {
    handleSubmit,
    formState: { isValid, isSubmitting },
  } = form

  // 안내 기록이 실패하면 홈에서 개설 완료 안내가 다시 보여 화면에 머물고 재시도
  async function handleSaved() {
    try {
      await markApprovalNoticeSeen(organization.id)
    } catch {
      showToast({
        title: '프로필은 저장했지만 시작하지 못했어요',
        description: '잠시 후 다시 시도해 주세요',
        icon: 'error',
      })
      return
    }
    setIsLeaving(true)
    showToast({ title: '단체 프로필을 저장했어요' })
    router.replace(MANAGE_HOME_PATH)
  }

  const { save } = useOrganizationProfileSave({ form, organization, onSaved: handleSaved })
  const isLocked = isSubmitting || isLeaving

  return (
    // 검증은 zod가 맡고, 브라우저 기본 검증(https 없는 링크 거부 등) 비활성
    <form noValidate onSubmit={handleSubmit(save)} className="flex flex-col gap-gap-xl">
      <div className="flex flex-col gap-gap-s">
        <h1 className="text-title3 font-bold text-neutral">단체 프로필을 채워 주세요</h1>
        <p className="text-body2 text-neutral-muted">
          공고 카드와 공고 상세에 보이는 정보예요. 모든 항목을 채워 주세요.
        </p>
      </div>
      <fieldset disabled={isLocked} className="flex min-w-0 flex-col gap-gap-xl">
        <OrganizationProfileFields form={form} organization={organization} />
      </fieldset>
      <Button type="submit" className="w-full" disabled={!isValid || isLocked}>
        저장하고 시작하기
      </Button>
    </form>
  )
}

export { OrganizationProfileSetupForm }
