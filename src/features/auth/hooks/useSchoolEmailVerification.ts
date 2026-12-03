import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
} from 'react'
import { flushSync } from 'react-dom'
import { useController, useWatch, type Control } from 'react-hook-form'
import {
  useRequestSchoolEmailVerificationMutation,
  useSchoolEmailStatusQuery,
  useVerifySchoolEmailMutation,
} from '@/features/auth/api/queries'
import type { SignupValues } from '@/features/auth/types'
import { getDomainCompletion, isSchoolEmail } from '@/features/auth/utils/schoolEmail'
import { useCodeVerification } from '@/hooks/useCodeVerification'
import { ApiError } from '@/lib/apiError'
import { useToast, type ToastMessage } from '@/providers/toastProvider'

// 서버 명세 5분 유효
const VERIFICATION_DURATION_SECONDS = 300
const MANUAL_SCHOOL_PLACEHOLDER = '학교 이메일 주소 전체를 입력해 주세요'
const CODE_SENT_MESSAGE = '메일이 오지 않았다면 스팸함을 확인해 주세요'
const CODE_MISMATCH_MESSAGE = '인증코드가 맞지 않아요. 다시 확인해 주세요'
const CODE_EXPIRED_MESSAGE = '입력 시간이 지났어요. 인증코드를 다시 받아 주세요'
const VERIFY_FAILED_MESSAGE = '잠시 후 다시 시도해 주세요'
const VERIFIED_MESSAGE = '인증이 완료되었어요'
const SEND_FAILED_TOAST = {
  title: '인증메일을 보내지 못했어요',
  description: '잠시 후 다시 시도해 주세요',
  icon: 'error',
} satisfies ToastMessage

// 메일을 고쳐야 하는 발송 거절, 그 밖의 실패는 토스트
function getEmailErrorMessage(error: Error | null) {
  if (!(error instanceof ApiError)) {
    return undefined
  }
  if (error.code === 'SCHOOL_409' && error.reason === 'EMAIL_ALREADY_VERIFIED') {
    return '이미 다른 계정에서 인증한 메일이에요'
  }
  if (error.code === 'SCHOOL_404') {
    return '등록되지 않은 학교 메일이에요'
  }
  return undefined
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

function useSchoolEmailVerification(control: Control<SignupValues>) {
  const school = useWatch({ control, name: 'school' })
  const { field: emailField } = useController({ control, name: 'schoolEmail' })
  const { field: codeField } = useController({ control, name: 'schoolEmailCode' })
  const { field: verifiedEmailField } = useController({ control, name: 'verifiedSchoolEmail' })
  const { showToast } = useToast()
  // Tab으로 도메인을 채운 직후면 Backspace 한 번에 아이디만 남김
  const [isDomainAutoFilled, setIsDomainAutoFilled] = useState(false)
  const notifiedFailedSendRef = useRef(0)

  const emailDomain = school?.emailDomain ?? null
  const domainSuffix = emailDomain ? `@${emailDomain}` : null
  const email = emailField.value
  const isVerified = verifiedEmailField.value !== null

  const verification = useCodeVerification({
    target: email,
    code: codeField.value,
    isTargetValid: isSchoolEmail(email, emailDomain),
    isVerified,
    durationSeconds: VERIFICATION_DURATION_SECONDS,
    sendMutation: useRequestSchoolEmailVerificationMutation(),
    toSendVariables: (targetEmail) => targetEmail,
    verifyMutation: useVerifySchoolEmailMutation(),
    toVerifyVariables: (targetEmail, code) => ({ email: targetEmail, code }),
    onCodeSent: () => codeField.onChange(''),
    onVerified: verifiedEmailField.onChange,
    onSendError: (error) => {
      if (!getEmailErrorMessage(error)) {
        showToast(SEND_FAILED_TOAST)
      }
    },
  })

  // 발송 접수 뒤 실제 발송이 실패하면 받기 전처럼 보여 주고 다시 받게 함, 입력 시간이 지나면 조회 중지
  const statusQuery = useSchoolEmailStatusQuery(
    email,
    verification.sendCount,
    verification.canEnterCode && !verification.isExpired,
  )
  const isSendFailed = verification.isCodeSent && statusQuery.data === 'FAILED'
  const isCodeSent = verification.isCodeSent && !isSendFailed

  useEffect(() => {
    if (isSendFailed && notifiedFailedSendRef.current !== verification.sendCount) {
      notifiedFailedSendRef.current = verification.sendCount
      showToast(SEND_FAILED_TOAST)
    }
  }, [isSendFailed, verification.sendCount, showToast])

  const emailErrorMessage = getEmailErrorMessage(verification.sendError)
  const domainCompletion = getDomainCompletion(email, emailDomain)
  const placeholder = emailDomain ? `아이디@${emailDomain}` : MANUAL_SCHOOL_PLACEHOLDER

  let verificationStatus = ''
  if (isVerified) {
    verificationStatus = VERIFIED_MESSAGE
  } else if (isCodeSent) {
    verificationStatus = CODE_SENT_MESSAGE
  }

  function changeEmail(nextEmail: string) {
    verification.clearSendError()
    emailField.onChange(nextEmail)
  }

  function handleEmailChange(event: ChangeEvent<HTMLInputElement>) {
    setIsDomainAutoFilled(false)
    const nextEmail = event.target.value
    // 채워 둔 도메인 앞에 주소 전체를 입력하면 도메인이 두 번 붙지 않게 채워 둔 쪽 제거
    const typedPart =
      domainSuffix && nextEmail.endsWith(domainSuffix)
        ? nextEmail.slice(0, -domainSuffix.length)
        : ''
    changeEmail(isSchoolEmail(typedPart, null) ? typedPart : nextEmail)
  }

  function handleEmailFocus(event: FocusEvent<HTMLInputElement>) {
    if (!domainSuffix || email !== '' || isVerified || verification.isVerifying) {
      return
    }
    // 도메인을 먼저 채우고 커서를 맨 앞에 두어 바로 아이디 입력
    const input = event.currentTarget
    flushSync(() => changeEmail(domainSuffix))
    input.setSelectionRange(0, 0)
  }

  // 브라우저가 클릭한 위치로 커서를 옮겨 아이디를 쓰기 전에는 다시 맨 앞으로
  function handleEmailClick(event: MouseEvent<HTMLInputElement>) {
    if (email === domainSuffix) {
      event.currentTarget.setSelectionRange(0, 0)
    }
  }

  function handleEmailBlur() {
    // 아이디 없이 나가면 채워 둔 도메인을 지워 안내 문구 다시 표시
    if (email === domainSuffix) {
      changeEmail('')
    }
    emailField.onBlur()
  }

  function handleEmailKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // 확인 중·인증 뒤에는 메일 칸이 수정 불가라 자동 완성·삭제도 하지 않음
    if (isVerified || verification.isVerifying) {
      setIsDomainAutoFilled(false)
      return
    }

    if (event.key === 'Tab' && !event.shiftKey && domainCompletion) {
      event.preventDefault()
      setIsDomainAutoFilled(true)
      changeEmail(domainCompletion.completedEmail)
      return
    }

    if (event.key === 'Backspace' && isDomainAutoFilled) {
      event.preventDefault()
      setIsDomainAutoFilled(false)
      changeEmail(email.slice(0, email.indexOf('@')))
      return
    }

    // 커서를 옮기거나 다른 키를 누르면 자동 입력 직후가 아님
    setIsDomainAutoFilled(false)
  }

  function handleCodeChange(event: ChangeEvent<HTMLInputElement>) {
    verification.clearVerifyResult()
    codeField.onChange(event.target.value.replace(/\D/g, ''))
  }

  return {
    emailField,
    codeField,
    placeholder,
    domainPreview: domainCompletion?.suffix ?? null,
    isVerified,
    isCodeSent,
    isVerifying: verification.isVerifying,
    canSendCode: verification.canSendCode && !emailErrorMessage,
    canEnterCode: verification.canEnterCode && !isSendFailed,
    canConfirmCode: verification.canConfirmCode && !isSendFailed,
    remainingSeconds: verification.remainingSeconds,
    emailErrorMessage,
    codeHelper: getCodeHelper(verification),
    isCodeInvalid:
      verification.isExpired || verification.isCodeMismatch || verification.verifyError !== null,
    verificationStatus,
    handleEmailChange,
    handleEmailFocus,
    handleEmailClick,
    handleEmailBlur,
    handleEmailKeyDown,
    handleEmailPointerDown: () => setIsDomainAutoFilled(false),
    handleCodeChange,
    handleSendCode: verification.sendCode,
    handleConfirmCode: verification.confirmCode,
  }
}

export { useSchoolEmailVerification }
