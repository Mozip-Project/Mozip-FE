'use client'

import CheckIcon from '@/assets/icons/check.svg'
import { Button } from '@/components/ui/Button/button'
import { TextField } from '@/components/ui/TextField/textField'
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
    isVerifying,
    canSendCode,
    canEnterCode,
    canConfirmCode,
    timer,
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
          readOnly={isVerified || isVerifying}
          trailing={
            isVerified && (
              <span className="flex items-center gap-gap-xs text-label1 font-semibold text-positive">
                <CheckIcon aria-hidden className="size-4" />
                인증 완료
              </span>
            )
          }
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
        <div className="flex items-start gap-gap-s">
          <TextField
            {...codeField}
            onChange={handleCodeChange}
            label="인증번호"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="6자리 숫자를 입력해 주세요"
            maxLength={6}
            required
            readOnly={isVerifying}
            aria-invalid={isCodeInvalid}
            helper={codeHelper}
            trailing={
              <span className="text-body2 font-medium text-critical">
                <span className="sr-only">남은 시간 </span>
                {timer}
              </span>
            }
            className="min-w-0 flex-1"
          />
          <Button disabled={!canConfirmCode} onClick={handleConfirmCode} className="mt-7 w-27">
            확인
          </Button>
        </div>
      )}
      <p role="status" className="sr-only">
        {verificationStatus}
      </p>
      <RegisteredPhoneDialog phone={registeredPhone} onClose={closeRegisteredPhoneDialog} />
    </div>
  )
}

export { PhoneVerificationFields }
