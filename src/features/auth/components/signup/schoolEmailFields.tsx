'use client'

import { Button } from '@/components/ui/Button/button'
import { TextField } from '@/components/ui/TextField/textField'
import { VerificationCodeField } from '@/components/ui/VerificationCodeField/verificationCodeField'
import { VerifiedBadge } from '@/components/ui/VerifiedBadge/verifiedBadge'
import { useSchoolEmailVerification } from '@/features/auth/hooks/useSchoolEmailVerification'
import type { SignupValues } from '@/features/auth/types'
import type { Control } from 'react-hook-form'

type SchoolEmailFieldsProps = {
  control: Control<SignupValues>
}

function SchoolEmailFields({ control }: SchoolEmailFieldsProps) {
  const {
    emailField,
    codeField,
    placeholder,
    domainPreview,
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
    handleEmailFocus,
    handleEmailClick,
    handleEmailBlur,
    handleEmailKeyDown,
    handleEmailPointerDown,
    handleCodeChange,
    handleSendCode,
    handleConfirmCode,
  } = useSchoolEmailVerification(control)

  return (
    <div className="flex flex-col gap-gap-l">
      <div className="flex items-start gap-gap-s">
        <div className="relative min-w-0 flex-1">
          <TextField
            {...emailField}
            onChange={handleEmailChange}
            onFocus={handleEmailFocus}
            onClick={handleEmailClick}
            onBlur={handleEmailBlur}
            onKeyDown={handleEmailKeyDown}
            onPointerDown={handleEmailPointerDown}
            label="대학교 이메일"
            // email 타입은 커서 위치를 옮길 수 없어 text 사용, 키보드는 inputMode로 유지
            type="text"
            inputMode="email"
            autoCapitalize="none"
            spellCheck={false}
            autoComplete="email"
            placeholder={placeholder}
            required
            readOnly={isVerified || isVerifying}
            aria-invalid={emailErrorMessage !== undefined}
            helper={emailErrorMessage}
            trailing={isVerified && <VerifiedBadge />}
          />
          {domainPreview && (
            // 입력한 아이디 뒤에 이어 보이도록 아이디 자리를 비워 둔 회색 도메인
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-4.25 top-7 flex h-12 items-center overflow-hidden text-body2 whitespace-pre"
            >
              <span className="invisible">{emailField.value}</span>
              <span className="font-medium text-placeholder">{domainPreview}</span>
            </span>
          )}
        </div>
        {!isVerified && (
          <Button
            variant={isCodeSent ? 'secondary' : 'primary'}
            disabled={!canSendCode}
            onClick={handleSendCode}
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

export { SchoolEmailFields }
