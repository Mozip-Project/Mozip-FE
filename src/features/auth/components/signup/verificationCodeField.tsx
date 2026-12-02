'use client'

import { Button } from '@/components/ui/Button/button'
import { TextField } from '@/components/ui/TextField/textField'
import type { ChangeEvent, ComponentProps } from 'react'

const VERIFICATION_CODE_LENGTH = 6

// 남은 시간 00:00 형식
function formatTimer(totalSeconds: number) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0')
  const seconds = String(totalSeconds % 60).padStart(2, '0')

  return `${minutes}:${seconds}`
}

type VerificationCodeFieldProps = Pick<ComponentProps<'input'>, 'name' | 'ref' | 'onBlur'> & {
  label: string
  value: string
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  remainingSeconds: number
  helper: string
  isInvalid: boolean
  isVerifying: boolean
  canConfirm: boolean
  onConfirm: () => void
}

// 휴대폰·학교 메일 인증의 인증번호 입력 + 남은 시간 + 확인
function VerificationCodeField({
  label,
  remainingSeconds,
  helper,
  isInvalid,
  isVerifying,
  canConfirm,
  onConfirm,
  ...inputProps
}: VerificationCodeFieldProps) {
  return (
    <div className="flex items-start gap-gap-s">
      <TextField
        {...inputProps}
        label={label}
        inputMode="numeric"
        autoComplete="one-time-code"
        placeholder="6자리 숫자를 입력해 주세요"
        maxLength={VERIFICATION_CODE_LENGTH}
        required
        readOnly={isVerifying}
        aria-invalid={isInvalid}
        helper={helper}
        trailing={
          <span className="text-body2 font-medium text-critical">
            <span className="sr-only">남은 시간 </span>
            {formatTimer(remainingSeconds)}
          </span>
        }
        className="min-w-0 flex-1"
      />
      <Button disabled={!canConfirm} onClick={onConfirm} className="mt-7 w-27">
        확인
      </Button>
    </div>
  )
}

export { VerificationCodeField }
