import { useController, type Control } from 'react-hook-form'
import { usePhoneCodeVerification } from '@/features/account/hooks/usePhoneCodeVerification'
import type { AccountEditValues } from '@/features/account/schemas/accountEditSchema'
import { getServerErrorMessage } from '@/features/account/utils/accountEdit'
import { formatRemainingTime } from '@/utils/date'
import { formatPhoneNumber } from '@/utils/phone'
import type { ChangeEvent } from 'react'

// 서버 requestPhoneChange 설명의 인증번호 유효 시간(5분)
const VERIFICATION_DURATION_SECONDS = 300
const CODE_SENT_MESSAGE = '인증번호를 보냈어요'
const VERIFIED_MESSAGE = '인증이 완료되었어요'
const CODE_MISMATCH_MESSAGE = '인증번호가 맞지 않아요. 다시 확인해 주세요'
const CODE_EXPIRED_MESSAGE = '입력 시간이 지났어요. 인증번호를 다시 받아 주세요'

type UsePhoneVerificationOptions = {
  control: Control<AccountEditValues>
  isVerified: boolean
  onVerified: (phone: string) => void
}

// 정보 수정 폼 값 연결과 안내 문구, 화면은 phoneSection이 담당
function usePhoneVerification({ control, isVerified, onVerified }: UsePhoneVerificationOptions) {
  const { field: newPhoneField } = useController({ control, name: 'newPhone' })
  const { field: codeField, fieldState: codeState } = useController({
    control,
    name: 'verificationCode',
  })
  const verification = usePhoneCodeVerification({
    phone: newPhoneField.value,
    code: codeField.value,
    isVerified,
    durationSeconds: VERIFICATION_DURATION_SECONDS,
    onCodeSent: () => codeField.onChange(''),
    onVerified,
  })

  const isChangingPhone = newPhoneField.value !== ''
  // 서버 오류는 요청 결과에서 읽고, 입력을 고치면 지움
  const phoneErrorMessage = verification.sendError
    ? getServerErrorMessage(verification.sendError)
    : undefined
  let codeErrorMessage: string | undefined
  if (verification.isExpired) {
    codeErrorMessage = CODE_EXPIRED_MESSAGE
  } else if (verification.verifyError) {
    codeErrorMessage = getServerErrorMessage(verification.verifyError)
  } else if (verification.isCodeMismatch) {
    codeErrorMessage = CODE_MISMATCH_MESSAGE
  }
  const phoneHelper = phoneErrorMessage ?? (verification.isCodeSent ? CODE_SENT_MESSAGE : undefined)
  const codeError = codeErrorMessage ?? codeState.error?.message
  const remainingTimeMessage = verification.canEnterCode
    ? `남은 시간 ${formatRemainingTime(verification.remainingSeconds)}`
    : undefined

  let verificationStatus = ''
  if (isVerified) {
    verificationStatus = VERIFIED_MESSAGE
  } else if (verification.isCodeSent) {
    verificationStatus = CODE_SENT_MESSAGE
  }

  function handleNewPhoneChange(event: ChangeEvent<HTMLInputElement>) {
    verification.clearSendError()
    newPhoneField.onChange(formatPhoneNumber(event.target.value))
  }

  function handleCodeChange(event: ChangeEvent<HTMLInputElement>) {
    verification.clearVerifyResult()
    codeField.onChange(event.target.value.replace(/\D/g, ''))
  }

  return {
    newPhoneField,
    codeField,
    isChangingPhone,
    isVerifying: verification.isVerifying,
    canSendCode: verification.canSendCode,
    canEnterCode: verification.canEnterCode,
    canConfirmCode: verification.canConfirmCode,
    phoneHelper,
    isPhoneInvalid: phoneErrorMessage !== undefined,
    codeHelper: codeError ?? remainingTimeMessage,
    isCodeInvalid: codeError !== undefined,
    verificationStatus,
    handleNewPhoneChange,
    handleCodeChange,
    handleSendCode: verification.sendCode,
    handleConfirmCode: verification.confirmCode,
  }
}

export { usePhoneVerification }
