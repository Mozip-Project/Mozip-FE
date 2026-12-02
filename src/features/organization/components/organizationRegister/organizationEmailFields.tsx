'use client'

import { Button } from '@/components/ui/Button/button'
import { TextField } from '@/components/ui/TextField/textField'
import { VerificationCodeField } from '@/components/ui/VerificationCodeField/verificationCodeField'
import { VerifiedBadge } from '@/components/ui/VerifiedBadge/verifiedBadge'
import { useOrganizationEmailVerification } from '@/features/organization/hooks/useOrganizationEmailVerification'
import type {
  OrganizationEmailError,
  OrganizationRegisterValues,
} from '@/features/organization/types'
import type { Control } from 'react-hook-form'

// 서버가 255자를 넘으면 형식 오류로 거절
const EMAIL_MAX_LENGTH = 255

type OrganizationEmailFieldsProps = {
  control: Control<OrganizationRegisterValues>
  submitEmailError: OrganizationEmailError | null
  onSubmitEmailErrorClear: () => void
}

function OrganizationEmailFields({
  control,
  submitEmailError,
  onSubmitEmailErrorClear,
}: OrganizationEmailFieldsProps) {
  const {
    emailField,
    codeField,
    isVerified,
    isCodeSent,
    isVerifying,
    canSendCode,
    canEnterCode,
    canConfirmCode,
    remainingSeconds,
    emailErrorMessage,
    codeHelper,
    isCodeInvalid,
    verificationStatus,
    handleEmailChange,
    handleCodeChange,
    handleSendCode,
    handleConfirmCode,
  } = useOrganizationEmailVerification({ control, submitEmailError, onSubmitEmailErrorClear })

  return (
    <div className="flex flex-col gap-gap-l">
      <div className="flex items-start gap-gap-s">
        <TextField
          {...emailField}
          onChange={handleEmailChange}
          label="단체 공식 이메일"
          type="email"
          inputMode="email"
          autoComplete="email"
          maxLength={EMAIL_MAX_LENGTH}
          placeholder="예) uxux@skku.edu"
          required
          readOnly={isVerified || isVerifying}
          aria-invalid={emailErrorMessage !== undefined}
          helper={emailErrorMessage}
          trailing={isVerified && <VerifiedBadge />}
          className="min-w-0 flex-1"
        />
        {!isVerified && (
          <Button
            variant={isCodeSent ? 'secondary' : 'primary'}
            disabled={!canSendCode}
            onClick={handleSendCode}
            // 인증메일 받기는 글자 폭대로 133, 다시 받기는 최소 108(Figma 5485:117615)
            className="mt-7 min-w-27"
          >
            {isCodeSent ? '다시 받기' : '인증메일 받기'}
          </Button>
        )}
      </div>
      {canEnterCode && (
        <VerificationCodeField
          {...codeField}
          onChange={handleCodeChange}
          label="인증코드"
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
    </div>
  )
}

export { OrganizationEmailFields }
