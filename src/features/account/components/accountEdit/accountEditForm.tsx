'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { Button } from '@/components/ui/Button/button'
import { PageHeader } from '@/components/ui/PageHeader/pageHeader'
import { StickyTopBar } from '@/components/ui/StickyTopBar/stickyTopBar'
import { useAccountEditSave } from '@/features/account/hooks/useAccountEditSave'
import {
  accountEditSchema,
  createAccountEditValues,
  type AccountEditValues,
} from '@/features/account/schemas/accountEditSchema'
import { NameSection } from './nameSection'
import { PasswordSection } from './passwordSection'
import { PhoneSection } from './phoneSection'
import { ProfileImageSection } from './profileImageSection'
import type { ComponentProps } from 'react'

type AccountEditFormProps = {
  name: string
  maskedPhone: string
  profileImageUrl: string | null
  backLink: ComponentProps<typeof PageHeader>['backLink']
}

function AccountEditForm({ name, maskedPhone, profileImageUrl, backLink }: AccountEditFormProps) {
  const form = useForm<AccountEditValues>({
    mode: 'onTouched',
    resolver: zodResolver(accountEditSchema),
    defaultValues: createAccountEditValues(name),
  })
  const {
    control,
    handleSubmit,
    trigger,
    formState: { isDirty, isSubmitting, errors },
  } = form
  const { save, verifiedPhone, setVerifiedPhone } = useAccountEditSave({ form, name })

  const newPhone = useWatch({ control, name: 'newPhone' })
  const isPhoneVerified = newPhone !== '' && verifiedPhone === newPhone
  const isPhoneVerificationPending = newPhone !== '' && !isPhoneVerified
  const hasVisibleError = Object.keys(errors).length > 0
  const canSave = isDirty && !hasVisibleError && !isPhoneVerificationPending && !isSubmitting

  return (
    <form noValidate onSubmit={(event) => void handleSubmit(save)(event)} className="flex flex-col">
      {/* 긴 폼에서도 저장 버튼이 보이도록 헤더 전체를 화면 위에 고정 */}
      {/* 헤더 위에 다른 내용이 없어 위 가림막을 항상 켜 빠른 스크롤 때 고정 판정 지연으로 비침 방지 */}
      <StickyTopBar className="pb-gap-l after:opacity-100 after:transition-none">
        <PageHeader
          title="정보 수정"
          backLink={backLink}
          actions={
            <Button type="submit" size="m" disabled={!canSave}>
              저장
            </Button>
          }
        />
      </StickyTopBar>
      {/* 공용 스크롤 여백은 48px 바 기준이라 더 높은 헤더에 focus된 칸이 가리지 않게 남는 높이만큼 추가 */}
      {/* 저장 중 입력이 응답 후 reset으로 덮어써지지 않도록 모든 입력 잠금 */}
      <fieldset
        disabled={isSubmitting}
        className="flex min-w-0 flex-col gap-gap-xxl [&_input]:scroll-mt-10"
      >
        <ProfileImageSection control={control} savedImageUrl={profileImageUrl} />
        <NameSection control={control} />
        <PhoneSection
          control={control}
          maskedPhone={maskedPhone}
          isVerified={isPhoneVerified}
          onVerified={setVerifiedPhone}
        />
        <PasswordSection control={control} trigger={trigger} />
      </fieldset>
    </form>
  )
}

export { AccountEditForm }
