import { useController, type Control } from 'react-hook-form'
import {
  useRequestOrganizationEmailVerificationMutation,
  useVerifyOrganizationEmailMutation,
} from '@/features/organization/api/organizer/queries'
import type { OrganizationRegisterValues } from '@/features/organization/types'
import { useCodeVerification } from '@/hooks/useCodeVerification'
import { useToast, type ToastMessage } from '@/providers/toastProvider'
import type { ChangeEvent } from 'react'

// 학교 메일 인증과 같은 5분 유효
const VERIFICATION_DURATION_SECONDS = 300
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const CODE_SENT_MESSAGE = '메일이 오지 않았다면 스팸함을 확인해 주세요.'
const CODE_MISMATCH_MESSAGE = '인증코드가 맞지 않아요. 다시 확인해 주세요.'
const CODE_EXPIRED_MESSAGE = '입력 시간이 지났어요. 인증코드를 다시 받아 주세요.'
const VERIFY_FAILED_MESSAGE = '잠시 후 다시 시도해 주세요.'
const VERIFIED_MESSAGE = '인증이 완료되었어요.'
const SEND_FAILED_TOAST = {
  title: '인증메일을 보내지 못했어요',
  description: '잠시 후 다시 시도해 주세요.',
  icon: 'error',
} satisfies ToastMessage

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

// 회원가입 학교 메일과 같은 흐름, 도메인 제한·자동 완성 없이 주소 전체 입력
function useOrganizationEmailVerification(control: Control<OrganizationRegisterValues>) {
  const { field: emailField } = useController({ control, name: 'email' })
  const { field: codeField } = useController({ control, name: 'emailCode' })
  const { field: verifiedEmailField } = useController({ control, name: 'verifiedEmail' })
  const { showToast } = useToast()

  const email = emailField.value.trim()
  const isVerified = verifiedEmailField.value !== null

  const verification = useCodeVerification({
    target: email,
    code: codeField.value,
    isTargetValid: EMAIL_PATTERN.test(email),
    isVerified,
    durationSeconds: VERIFICATION_DURATION_SECONDS,
    sendMutation: useRequestOrganizationEmailVerificationMutation(),
    toSendVariables: (targetEmail) => targetEmail,
    verifyMutation: useVerifyOrganizationEmailMutation(),
    toVerifyVariables: (targetEmail, code) => ({ email: targetEmail, code }),
    onCodeSent: () => codeField.onChange(''),
    onVerified: verifiedEmailField.onChange,
    onSendError: () => showToast(SEND_FAILED_TOAST),
  })

  let verificationStatus = ''
  if (isVerified) {
    verificationStatus = VERIFIED_MESSAGE
  } else if (verification.isCodeSent) {
    verificationStatus = CODE_SENT_MESSAGE
  }

  function handleEmailChange(event: ChangeEvent<HTMLInputElement>) {
    verification.clearSendError()
    emailField.onChange(event.target.value)
  }

  function handleCodeChange(event: ChangeEvent<HTMLInputElement>) {
    verification.clearVerifyResult()
    codeField.onChange(event.target.value.replace(/\D/g, ''))
  }

  return {
    emailField,
    codeField,
    isVerified,
    isCodeSent: verification.isCodeSent,
    isVerifying: verification.isVerifying,
    canSendCode: verification.canSendCode,
    canEnterCode: verification.canEnterCode,
    canConfirmCode: verification.canConfirmCode,
    remainingSeconds: verification.remainingSeconds,
    codeHelper: getCodeHelper(verification),
    isCodeInvalid:
      verification.isExpired || verification.isCodeMismatch || verification.verifyError !== null,
    verificationStatus,
    handleEmailChange,
    handleCodeChange,
    handleSendCode: verification.sendCode,
    handleConfirmCode: verification.confirmCode,
  }
}

export { useOrganizationEmailVerification }
