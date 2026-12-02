'use client'

import { useWatch, type Control } from 'react-hook-form'
import { Button } from '@/components/ui/Button/button'
import type {
  OrganizationEmailError,
  OrganizationRegisterValues,
} from '@/features/organization/types'
import { isCertificationComplete } from '@/features/organization/utils/organizationRegister'
import { OrganizationEmailFields } from './organizationEmailFields'
import { OrganizationProofFields } from './organizationProofFields'
import type { ComponentProps } from 'react'

type OrganizationCertificationStepProps = Omit<
  ComponentProps<typeof OrganizationProofFields>,
  'control'
> & {
  control: Control<OrganizationRegisterValues>
  isSubmitting: boolean
  onSubmit: () => void
  submitEmailError: OrganizationEmailError | null
  onSubmitEmailErrorClear: () => void
}

function OrganizationCertificationStep({
  control,
  isSubmitting,
  onSubmit,
  submitEmailError,
  onSubmitEmailErrorClear,
  ...proofFileHandlers
}: OrganizationCertificationStepProps) {
  const [verifiedEmail, proofLink, proofFile] = useWatch({
    control,
    name: ['verifiedEmail', 'proofLink', 'proofFile'],
  })
  const canSubmit =
    isCertificationComplete({ verifiedEmail, proofLink, proofFile }) && !isSubmitting

  return (
    <>
      <div className="flex flex-col gap-gap-s">
        <h1 className="text-title3 font-bold text-neutral">단체를 인증해 주세요</h1>
        <p className="text-body2 text-neutral-muted">관리자가 확인한 뒤 단체가 개설돼요.</p>
      </div>
      <OrganizationEmailFields
        control={control}
        submitEmailError={submitEmailError}
        onSubmitEmailErrorClear={onSubmitEmailErrorClear}
      />
      <OrganizationProofFields control={control} {...proofFileHandlers} />
      <Button disabled={!canSubmit} onClick={onSubmit} className="w-full">
        {isSubmitting ? '심사 요청하는 중' : '관리자 심사 요청하기'}
      </Button>
    </>
  )
}

export { OrganizationCertificationStep }
