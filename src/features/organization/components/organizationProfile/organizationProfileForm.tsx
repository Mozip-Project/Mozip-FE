'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useRef } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { Button } from '@/components/ui/Button/button'
import { PageHeader } from '@/components/ui/PageHeader/pageHeader'
import { StickyTopBar } from '@/components/ui/StickyTopBar/stickyTopBar'
import { TextField } from '@/components/ui/TextField/textField'
import { useOrganizationProfileSave } from '@/features/organization/hooks/useOrganizationProfileSave'
import {
  INTRODUCTION_MAX_LENGTH,
  createOrganizationProfileSchema,
  type OrganizationProfileValues,
} from '@/features/organization/schemas/organizationProfileSchema'
import {
  isStudentCouncil,
  toOrganizationProfileValues,
  toOrganizationSummary,
} from '@/features/organization/utils/organizationProfile'
import type { OrganizationProfileFieldsFragment } from '@/gql/graphql'
import { useLeaveConfirm } from '@/hooks/useLeaveConfirm'
import { useStickyTopBarHeight } from '@/hooks/useStickyTopBarHeight'
import { ActivityCategoryField } from './activityCategoryField'
import { KeywordField } from './keywordField'
import { LinkField } from './linkField'
import { LogoField } from './logoField'
import { OrganizationProfileLeaveDialog } from './organizationProfileLeaveDialog'
import { OrganizationSummary } from './organizationSummary'
import type { Route } from 'next'

type OrganizationProfileFormProps = {
  // 단체가 바뀌면 호출부에서 key로 폼을 새로 만듦
  organization: OrganizationProfileFieldsFragment
}

function OrganizationProfileForm({ organization }: OrganizationProfileFormProps) {
  const isStudentCouncilOrganization = isStudentCouncil(organization)
  const form = useForm<OrganizationProfileValues>({
    mode: 'onChange',
    resolver: zodResolver(
      createOrganizationProfileSchema({
        isStudentCouncil: isStudentCouncilOrganization,
        hasSavedLogo: organization.logoUrl !== null,
      }),
    ),
    defaultValues: toOrganizationProfileValues(organization),
  })
  const {
    control,
    register,
    handleSubmit,
    formState: { isValid, isDirty, isSubmitting, errors },
  } = form
  const { save } = useOrganizationProfileSave({ form, organization })
  const canSave = isValid && isDirty && !isSubmitting
  const router = useRouter()
  // 저장한 값에서 바뀐 입력이 있을 때만 이탈 확인
  const { pendingHref, cancelLeave } = useLeaveConfirm(isDirty)
  const stickyHeaderRef = useRef<HTMLDivElement>(null)
  useStickyTopBarHeight(stickyHeaderRef)

  // 최대 글자수에 도달하면 더 입력되지 않으므로 안내만 표시
  const isIntroductionAtMax =
    useWatch({ control, name: 'introduction' }).length >= INTRODUCTION_MAX_LENGTH
  const introductionServerError =
    errors.introduction?.type === 'server' ? errors.introduction.message : undefined
  const introductionHelper =
    introductionServerError ??
    (isIntroductionAtMax ? `최대 ${INTRODUCTION_MAX_LENGTH}자까지 입력할 수 있어요` : undefined)

  function handleLeave() {
    if (!pendingHref) {
      return
    }
    cancelLeave()
    router.push(pendingHref as Route)
  }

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
          <Controller
            name="logo"
            control={control}
            render={({ field }) => (
              <LogoField
                value={field.value}
                onChange={field.onChange}
                savedLogoUrl={organization.logoUrl}
              />
            )}
          />
          <TextField
            label="단체명"
            helper="단체명 변경은 관리자에게 문의해 주세요"
            defaultValue={organization.name}
            disabled
          />
          <TextField
            {...register('introduction')}
            label={`한 줄 소개 (최대 ${INTRODUCTION_MAX_LENGTH}자)`}
            placeholder="단체 소개를 입력해 주세요"
            maxLength={INTRODUCTION_MAX_LENGTH}
            aria-invalid={isIntroductionAtMax || introductionServerError !== undefined}
            helper={introductionHelper}
            required
          />
          {!isStudentCouncilOrganization && (
            <Controller
              name="categories"
              control={control}
              render={({ field }) => (
                <ActivityCategoryField value={field.value} onChange={field.onChange} />
              )}
            />
          )}
          <Controller
            name="keywords"
            control={control}
            render={({ field }) => <KeywordField value={field.value} onChange={field.onChange} />}
          />
          <LinkField control={control} />
        </fieldset>
      </div>
      <OrganizationProfileLeaveDialog
        open={pendingHref !== null}
        onStay={cancelLeave}
        onLeave={handleLeave}
      />
    </form>
  )
}

export { OrganizationProfileForm }
