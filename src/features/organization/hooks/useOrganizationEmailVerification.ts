import { useController, type Control } from 'react-hook-form'
import {
  useRequestOrganizationEmailVerificationMutation,
  useVerifyOrganizationEmailMutation,
} from '@/features/organization/api/organizer/queries'
import type {
  OrganizationEmailError,
  OrganizationRegisterValues,
} from '@/features/organization/types'
import { getOrganizationEmailError } from '@/features/organization/utils/organizationRegister'
import { useCodeVerification } from '@/hooks/useCodeVerification'
import { ApiError } from '@/lib/apiError'
import { useToast, type ToastMessage } from '@/providers/toastProvider'
import type { ChangeEvent } from 'react'

// 서버 명세 5분 유효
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
const RESEND_TOO_SOON_TOAST = {
  title: '잠시 후 다시 받아 주세요',
  description: '인증메일은 1분에 한 번 받을 수 있어요.',
  icon: 'error',
} satisfies ToastMessage
const EMAIL_ERROR_MESSAGE = {
  INVALID: '메일 형식이 맞지 않아요.',
  ALREADY_USED: '이미 다른 단체가 쓰는 메일이에요.',
  NOT_VERIFIED: '인증 시간이 지났어요. 다시 인증해 주세요.',
} satisfies Record<OrganizationEmailError, string>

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

type UseOrganizationEmailVerificationOptions = {
  control: Control<OrganizationRegisterValues>
  // 심사 요청에서 거절된 이유, 메일을 고치거나 다시 받으면 지움
  submitEmailError: OrganizationEmailError | null
  onSubmitEmailErrorClear: () => void
}

// 회원가입 학교 메일과 같은 흐름, 도메인 제한·자동 완성 없이 주소 전체 입력
function useOrganizationEmailVerification({
  control,
  submitEmailError,
  onSubmitEmailErrorClear,
}: UseOrganizationEmailVerificationOptions) {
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
    onCodeSent: () => {
      codeField.onChange('')
      onSubmitEmailErrorClear()
    },
    onVerified: verifiedEmailField.onChange,
    onSendError: (error) => {
      if (error instanceof ApiError && error.code === 'ORG_429') {
        showToast(RESEND_TOO_SOON_TOAST)
        return
      }
      if (!getOrganizationEmailError(error)) {
        showToast(SEND_FAILED_TOAST)
      }
    },
  })

  const emailError = getOrganizationEmailError(verification.sendError) ?? submitEmailError
  // 인증 시간이 지난 것만 같은 메일로 다시 받을 수 있음
  const canResendToSameEmail = emailError === null || emailError === 'NOT_VERIFIED'
  // 심사 요청에서 거절되면 받았던 코드는 쓸 수 없어 다시 받을 때까지 숨김
  const canEnterCode = verification.canEnterCode && submitEmailError === null

  let verificationStatus = ''
  if (isVerified) {
    verificationStatus = VERIFIED_MESSAGE
  } else if (canEnterCode) {
    verificationStatus = CODE_SENT_MESSAGE
  }

  function handleEmailChange(event: ChangeEvent<HTMLInputElement>) {
    verification.clearSendError()
    onSubmitEmailErrorClear()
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
    canSendCode: verification.canSendCode && canResendToSameEmail,
    canEnterCode,
    canConfirmCode: verification.canConfirmCode && canEnterCode,
    remainingSeconds: verification.remainingSeconds,
    emailErrorMessage: emailError ? EMAIL_ERROR_MESSAGE[emailError] : undefined,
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
