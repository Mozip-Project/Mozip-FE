'use client'

import { Button } from '@/components/ui/Button/button'
import { TextField } from '@/components/ui/TextField/textField'
import { VerificationCodeField } from '@/components/ui/VerificationCodeField/verificationCodeField'
import { VerifiedBadge } from '@/components/ui/VerifiedBadge/verifiedBadge'
import { useOrganizationEmailVerification } from '@/features/organization/hooks/useOrganizationEmailVerification'
import type { OrganizationRegisterValues } from '@/features/organization/types'
import type { Control } from 'react-hook-form'

type OrganizationEmailFieldsProps = {
  control: Control<OrganizationRegisterValues>
}

function OrganizationEmailFields({ control }: OrganizationEmailFieldsProps) {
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
    codeHelper,
    isCodeInvalid,
    verificationStatus,
    handleEmailChange,
    handleCodeChange,
    handleSendCode,
    handleConfirmCode,
  } = useOrganizationEmailVerification(control)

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
          placeholder="예) uxux@skku.edu"
          required
          readOnly={isVerified || isVerifying}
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
