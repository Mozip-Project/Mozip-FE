'use client'

import { Controller, useWatch, type UseFormReturn } from 'react-hook-form'
import { TextField } from '@/components/ui/TextField/textField'
import {
  INTRODUCTION_MAX_LENGTH,
  type OrganizationProfileValues,
} from '@/features/organization/schemas/organizationProfileSchema'
import { isStudentCouncil } from '@/features/organization/utils/organizationProfile'
import type { OrganizationProfileFieldsFragment } from '@/gql/graphql'
import { ActivityCategoryField } from './activityCategoryField'
import { KeywordField } from './keywordField'
import { LinkField } from './linkField'
import { LogoField } from './logoField'

type OrganizationProfileFieldsProps = {
  form: UseFormReturn<OrganizationProfileValues>
  organization: OrganizationProfileFieldsFragment
}

// 로고~링크 입력 묶음, 감싸는 fieldset과 저장 버튼은 화면마다 다름
function OrganizationProfileFields({ form, organization }: OrganizationProfileFieldsProps) {
  const {
    control,
    register,
    formState: { errors },
  } = form

  // 최대 글자수에 도달하면 더 입력되지 않으므로 안내만 표시
  const isIntroductionAtMax =
    useWatch({ control, name: 'introduction' }).length >= INTRODUCTION_MAX_LENGTH
  const introductionServerError =
    errors.introduction?.type === 'server' ? errors.introduction.message : undefined
  const introductionHelper =
    introductionServerError ??
    (isIntroductionAtMax ? `최대 ${INTRODUCTION_MAX_LENGTH}자까지 입력할 수 있어요` : undefined)

  return (
    <>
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
      {!isStudentCouncil(organization) && (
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
    </>
  )
}

export { OrganizationProfileFields }
