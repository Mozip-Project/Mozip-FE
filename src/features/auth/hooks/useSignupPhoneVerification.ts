import { useState, type ChangeEvent } from 'react'
import { useController, type Control } from 'react-hook-form'
import { usePhoneCodeVerification } from '@/features/account/hooks/usePhoneCodeVerification'
import type { SignupValues } from '@/features/auth/types'
import { ApiError } from '@/lib/apiError'
import { useToast, type ToastMessage } from '@/providers/toastProvider'
import { formatPhoneNumber } from '@/utils/phone'

// Figma 기준 5분, 명세 requestPhoneChange는 3분
const VERIFICATION_DURATION_SECONDS = 300
const REGISTERED_PHONE_ERROR_CODE = 'USER_001'
const CODE_SENT_MESSAGE = '인증번호를 보냈어요.'
const CODE_EXPIRED_MESSAGE = '입력 시간이 지났어요. 인증번호를 다시 받아 주세요.'
const VERIFIED_MESSAGE = '인증이 완료되었어요.'
const VERIFY_FAILED_MESSAGE = '잠시 후 다시 시도해 주세요.'
const SEND_FAILED_TOAST = {
  title: '인증번호를 보내지 못했어요',
  description: '잠시 후 다시 시도해 주세요.',
  icon: 'error',
} satisfies ToastMessage

function isRegisteredPhoneError(error: Error | null) {
  return error instanceof ApiError && error.code === REGISTERED_PHONE_ERROR_CODE
}

// 남은 시간 00:00 형식
function formatTimer(totalSeconds: number) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0')
  const seconds = String(totalSeconds % 60).padStart(2, '0')

  return `${minutes}:${seconds}`
}

function getCodeHelper(isExpired: boolean, verifyError: Error | null) {
  if (isExpired) {
    return CODE_EXPIRED_MESSAGE
  }
  if (verifyError) {
    return verifyError instanceof ApiError ? verifyError.message : VERIFY_FAILED_MESSAGE
  }
  return CODE_SENT_MESSAGE
}

function useSignupPhoneVerification(control: Control<SignupValues>) {
  const { field: phoneField } = useController({ control, name: 'phone' })
  const { field: codeField } = useController({ control, name: 'verificationCode' })
  const { field: verifiedPhoneField } = useController({ control, name: 'verifiedPhone' })
  const { showToast } = useToast()
  // 가입된 번호 팝업에 보여 줄 번호, 없으면 닫힘
  const [registeredPhone, setRegisteredPhone] = useState<string | null>(null)

  // 인증 후 번호 수정 불가라 인증한 번호가 있으면 인증 완료
  const isVerified = verifiedPhoneField.value !== null

  function handleSendError(error: Error) {
    if (isRegisteredPhoneError(error)) {
      setRegisteredPhone(phoneField.value)
      return
    }
    showToast(SEND_FAILED_TOAST)
  }

  const verification = usePhoneCodeVerification({
    phone: phoneField.value,
    code: codeField.value,
    isVerified,
    durationSeconds: VERIFICATION_DURATION_SECONDS,
    onCodeSent: () => codeField.onChange(''),
    onVerified: verifiedPhoneField.onChange,
    onSendError: handleSendError,
  })

  // 가입된 번호는 번호를 고치기 전까지 다시 받지 않음
  const canSendCode = verification.canSendCode && !isRegisteredPhoneError(verification.sendError)

  let verificationStatus = ''
  if (isVerified) {
    verificationStatus = VERIFIED_MESSAGE
  } else if (verification.isCodeSent) {
    verificationStatus = CODE_SENT_MESSAGE
  }

  function handlePhoneChange(event: ChangeEvent<HTMLInputElement>) {
    verification.clearSendError()
    phoneField.onChange(formatPhoneNumber(event.target.value))
  }

  function handleCodeChange(event: ChangeEvent<HTMLInputElement>) {
    verification.clearVerifyError()
    codeField.onChange(event.target.value.replace(/\D/g, ''))
  }

  return {
    phoneField,
    codeField,
    isVerified,
    isCodeSent: verification.isCodeSent,
    isVerifying: verification.isVerifying,
    canSendCode,
    canEnterCode: verification.canEnterCode,
    canConfirmCode: verification.canConfirmCode,
    timer: formatTimer(verification.remainingSeconds),
    codeHelper: getCodeHelper(verification.isExpired, verification.verifyError),
    isCodeInvalid: verification.isExpired || verification.verifyError !== null,
    verificationStatus,
    registeredPhone,
    closeRegisteredPhoneDialog: () => setRegisteredPhone(null),
    handlePhoneChange,
    handleCodeChange,
    handleSendCode: verification.sendCode,
    handleConfirmCode: verification.confirmCode,
  }
}

export { useSignupPhoneVerification }
