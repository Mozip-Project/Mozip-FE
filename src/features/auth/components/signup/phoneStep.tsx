'use client'

import { useWatch, type Control } from 'react-hook-form'
import { Button } from '@/components/ui/Button/button'
import type { SignupValues } from '@/features/auth/types'
import { PhoneVerificationFields } from './phoneVerificationFields'
import { TermsAgreement } from './termsAgreement'

type PhoneStepProps = {
  control: Control<SignupValues>
  onNext: () => void
}

// 휴대폰 인증과 필수 약관 2개 동의가 끝나야 다음 단계 가능
function isPhoneStepComplete({
  verifiedPhone,
  isServiceTermsAgreed,
  isPrivacyTermsAgreed,
}: Pick<SignupValues, 'verifiedPhone' | 'isServiceTermsAgreed' | 'isPrivacyTermsAgreed'>) {
  return verifiedPhone !== null && isServiceTermsAgreed && isPrivacyTermsAgreed
}

function PhoneStep({ control, onNext }: PhoneStepProps) {
  const [verifiedPhone, isServiceTermsAgreed, isPrivacyTermsAgreed] = useWatch({
    control,
    name: ['verifiedPhone', 'isServiceTermsAgreed', 'isPrivacyTermsAgreed'],
  })
  const canMoveNext = isPhoneStepComplete({
    verifiedPhone,
    isServiceTermsAgreed,
    isPrivacyTermsAgreed,
  })

  return (
    <>
      <h1 className="text-title3 font-bold text-neutral">휴대폰 번호를 인증해 주세요</h1>
      <PhoneVerificationFields control={control} />
      <TermsAgreement control={control} />
      <Button disabled={!canMoveNext} onClick={onNext} className="w-full">
        다음
      </Button>
    </>
  )
}

export { PhoneStep, isPhoneStepComplete }
