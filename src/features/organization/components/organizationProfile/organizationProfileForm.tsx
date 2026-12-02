'use client'

import { useRef } from 'react'
import { Button } from '@/components/ui/Button/button'
import { LeaveConfirmDialog } from '@/components/ui/LeaveConfirmDialog/leaveConfirmDialog'
import { PageHeader } from '@/components/ui/PageHeader/pageHeader'
import { StickyTopBar } from '@/components/ui/StickyTopBar/stickyTopBar'
import { useOrganizationProfileForm } from '@/features/organization/hooks/useOrganizationProfileForm'
import { useOrganizationProfileSave } from '@/features/organization/hooks/useOrganizationProfileSave'
import { toOrganizationSummary } from '@/features/organization/utils/organizationProfile'
import type { OrganizationProfileFieldsFragment } from '@/gql/graphql'
import { useStickyTopBarHeight } from '@/hooks/useStickyTopBarHeight'
import { useToast } from '@/providers/toastProvider'
import { OrganizationProfileFields } from './organizationProfileFields'
import { OrganizationSummary } from './organizationSummary'

type OrganizationProfileFormProps = {
  // 단체가 바뀌면 호출부에서 key로 폼을 새로 만듦
  organization: OrganizationProfileFieldsFragment
}

function OrganizationProfileForm({ organization }: OrganizationProfileFormProps) {
  const { showToast } = useToast()
  const form = useOrganizationProfileForm(organization)
  const {
    handleSubmit,
    formState: { isValid, isDirty, isSubmitting },
  } = form
  const { save } = useOrganizationProfileSave({
    form,
    organization,
    onSaved: () => showToast({ title: '단체 프로필을 저장했어요' }),
  })
  const canSave = isValid && isDirty && !isSubmitting
  const stickyHeaderRef = useRef<HTMLDivElement>(null)
  useStickyTopBarHeight(stickyHeaderRef)

  return (
    // 검증은 zod가 맡고, 브라우저 기본 검증(https 없는 링크 거부 등) 비활성
    <form noValidate onSubmit={handleSubmit(save)} className="flex flex-col gap-gap-xl">
      {/* 긴 폼에서도 저장 버튼이 보이도록 헤더 고정, 위에 다른 내용이 없어 위 가림막은 항상 켬 */}
      <StickyTopBar className="-mb-gap-xl after:opacity-100 after:transition-none">
        <div ref={stickyHeaderRef} className="pb-gap-xl">
          <PageHeader
            title="단체 프로필"
            actions={
              <Button type="submit" size="m" disabled={!canSave}>
                저장
              </Button>
            }
          />
        </div>
      </StickyTopBar>
      <div className="flex flex-col gap-gap-s">
        <OrganizationSummary summary={toOrganizationSummary(organization)} />
        {/* 저장 중 입력이 응답 후 reset으로 덮어써지지 않도록 모든 입력 잠금 */}
        <fieldset
          disabled={isSubmitting}
          className="flex min-w-0 flex-col gap-gap-xl bg-layer-default p-padding-xl"
        >
          <OrganizationProfileFields form={form} organization={organization} />
        </fieldset>
      </div>
      {/* 저장한 값에서 바뀐 입력이 있을 때만 이탈 확인 */}
      <LeaveConfirmDialog
        shouldConfirm={isDirty}
        title="저장하지 않은 변경사항이 있어요"
        description="지금 나가면 변경한 내용이 사라져요"
        stayLabel="계속 수정하기"
      />
    </form>
  )
}

export { OrganizationProfileForm }
