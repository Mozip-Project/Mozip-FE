import { Button } from '@/components/ui/Button/button'
import { TextField } from '@/components/ui/TextField/textField'
import { usePhoneVerification } from '@/features/account/hooks/usePhoneVerification'
import type { AccountEditValues } from '@/features/account/schemas/accountEditSchema'
import type { Control } from 'react-hook-form'

type PhoneSectionProps = {
  control: Control<AccountEditValues>
  maskedPhone: string
  isVerified: boolean
  onVerified: (phone: string) => void
}

function PhoneSection({ control, maskedPhone, isVerified, onVerified }: PhoneSectionProps) {
  const {
    newPhoneField,
    codeField,
    isChangingPhone,
    isVerifying,
    canSendCode,
    canEnterCode,
    canConfirmCode,
    phoneHelper,
    isPhoneInvalid,
    codeHelper,
    isCodeInvalid,
    verificationStatus,
    handleNewPhoneChange,
    handleCodeChange,
    handleSendCode,
    handleConfirmCode,
  } = usePhoneVerification({ control, isVerified, onVerified })

  return (
    <section className="flex flex-col gap-gap-l">
      <div className="flex flex-col gap-gap-xxs">
        <h2 className="text-headline1 font-semibold text-neutral">휴대폰 번호</h2>
        <p className="text-label2 text-neutral-subtle">새 번호 인증 후 저장해 주세요</p>
      </div>
      <TextField label="현재 번호" defaultValue={maskedPhone} disabled />
      <div className="flex items-start gap-gap-s">
        <TextField
          {...newPhoneField}
          onChange={handleNewPhoneChange}
          label="새 휴대폰 번호"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          placeholder="010-0000-0000"
          required={isChangingPhone}
          disabled={isVerifying}
          aria-invalid={isPhoneInvalid}
          helper={phoneHelper}
          className="min-w-0 flex-1"
        />
        <Button
          variant="secondary"
          disabled={!canSendCode}
          onClick={handleSendCode}
          className="mt-7"
        >
          인증번호 받기
        </Button>
      </div>
      <div className="flex items-start gap-gap-s">
        <TextField
          {...codeField}
          onChange={handleCodeChange}
          label="인증번호 입력"
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="인증번호 6자리"
          maxLength={6}
          required={isChangingPhone}
          disabled={!canEnterCode || isVerifying}
          aria-invalid={isCodeInvalid}
          helper={codeHelper}
          className="min-w-0 flex-1"
        />
        <Button
          variant="secondary"
          disabled={!canConfirmCode}
          onClick={handleConfirmCode}
          className="mt-7"
        >
          확인
        </Button>
      </div>
      <p role="status" className="sr-only">
        {verificationStatus}
      </p>
    </section>
  )
}

export { PhoneSection }
