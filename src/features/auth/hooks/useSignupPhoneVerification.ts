import { useState, type ChangeEvent } from 'react'
import { useController, type Control } from 'react-hook-form'
import {
  useRequestPhoneVerificationMutation,
  useVerifyPhoneMutation,
} from '@/features/auth/api/queries'
import type { SignupValues } from '@/features/auth/types'
import { useCodeVerification } from '@/hooks/useCodeVerification'
import { ApiError } from '@/lib/apiError'
import { useToast, type ToastMessage } from '@/providers/toastProvider'
import { formatPhoneNumber, isFormattedPhoneNumber, toPhoneDigits } from '@/utils/phone'

// 서버 명세·Figma 모두 5분
const VERIFICATION_DURATION_SECONDS = 300
const REGISTERED_PHONE_ERROR_CODE = 'USER_001'
const CODE_SENT_MESSAGE = '인증번호를 보냈어요.'
// TODO: 인증번호 틀림 문구 디자인 확인 필요, 서버가 메시지 없이 false만 줌
const CODE_MISMATCH_MESSAGE = '인증번호가 맞지 않아요. 다시 확인해 주세요.'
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

type CodeHelperState = {
  isExpired: boolean
  isCodeMismatch: boolean
  verifyError: Error | null
}

function getCodeHelper({ isExpired, isCodeMismatch, verifyError }: CodeHelperState) {
  if (isExpired) {
    return CODE_EXPIRED_MESSAGE
  }
  if (isCodeMismatch) {
    return CODE_MISMATCH_MESSAGE
  }
  return verifyError ? VERIFY_FAILED_MESSAGE : CODE_SENT_MESSAGE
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

  // 회원가입용 번호 인증, 로그인 없이 호출
  const verification = useCodeVerification({
    target: phoneField.value,
    code: codeField.value,
    isTargetValid: isFormattedPhoneNumber(phoneField.value),
    isVerified,
    durationSeconds: VERIFICATION_DURATION_SECONDS,
    sendMutation: useRequestPhoneVerificationMutation(),
    toSendVariables: toPhoneDigits,
    verifyMutation: useVerifyPhoneMutation(),
    toVerifyVariables: (targetPhone, code) => ({ phone: toPhoneDigits(targetPhone), code }),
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
    verification.clearVerifyResult()
    codeField.onChange(event.target.value.replace(/\D/g, ''))
  }

  return {
    phoneField,
    codeField,
    isVerified,
    isCodeSent: verification.isCodeSent,
    // 발송 중 번호를 바꾸면 늦게 온 결과가 바뀐 번호에 적용되므로 잠금
    isPhoneLocked: isVerified || verification.isSending || verification.isVerifying,
    isVerifying: verification.isVerifying,
    canSendCode,
    canEnterCode: verification.canEnterCode,
    canConfirmCode: verification.canConfirmCode,
    remainingSeconds: verification.remainingSeconds,
    codeHelper: getCodeHelper(verification),
    isCodeInvalid:
      verification.isExpired || verification.isCodeMismatch || verification.verifyError !== null,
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
