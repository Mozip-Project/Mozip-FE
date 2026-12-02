'use client'

import { Button } from '@/components/ui/Button/button'
import { TextField } from '@/components/ui/TextField/textField'
import { VerificationCodeField } from '@/components/ui/VerificationCodeField/verificationCodeField'
import { VerifiedBadge } from '@/components/ui/VerifiedBadge/verifiedBadge'
import { useSignupPhoneVerification } from '@/features/auth/hooks/useSignupPhoneVerification'
import type { SignupValues } from '@/features/auth/types'
import { RegisteredPhoneDialog } from './registeredPhoneDialog'
import type { Control } from 'react-hook-form'

type PhoneVerificationFieldsProps = {
  control: Control<SignupValues>
}

function PhoneVerificationFields({ control }: PhoneVerificationFieldsProps) {
  const {
    phoneField,
    codeField,
    isVerified,
    isCodeSent,
    isPhoneLocked,
    isVerifying,
    canSendCode,
    canEnterCode,
    canConfirmCode,
    remainingSeconds,
    codeHelper,
    isCodeInvalid,
    verificationStatus,
    registeredPhone,
    closeRegisteredPhoneDialog,
    handlePhoneChange,
    handleCodeChange,
    handleSendCode,
    handleConfirmCode,
  } = useSignupPhoneVerification(control)

  return (
    <div className="flex flex-col gap-gap-l">
      <div className="flex items-start gap-gap-s">
        <TextField
          {...phoneField}
          onChange={handlePhoneChange}
          label="휴대폰 번호"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          placeholder="휴대폰 번호를 입력해 주세요"
          required
          readOnly={isPhoneLocked}
          trailing={isVerified && <VerifiedBadge />}
          className="min-w-0 flex-1"
        />
        {!isVerified && (
          <Button
            variant={isCodeSent ? 'secondary' : 'primary'}
            disabled={!canSendCode}
            onClick={handleSendCode}
            className="mt-7 min-w-27"
          >
            {isCodeSent ? '다시 받기' : '인증번호 받기'}
          </Button>
        )}
      </div>
      {canEnterCode && (
        <VerificationCodeField
          {...codeField}
          onChange={handleCodeChange}
          label="인증번호"
          remainingSeconds={remainingSeconds}
          helper={codeHelper}
          isInvalid={isCodeInvalid}
          isVerifying={isVerifying}
          canConfirm={canConfirmCode}
          onConfirm={handleConfirmCode}
        />
      )}
      <p role="status" className="sr-only">
        {verificationStatus}
      </p>
      <RegisteredPhoneDialog phone={registeredPhone} onClose={closeRegisteredPhoneDialog} />
    </div>
  )
}

export { PhoneVerificationFields }
