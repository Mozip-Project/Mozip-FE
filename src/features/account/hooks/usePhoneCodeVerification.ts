import { useState } from 'react'
import {
  useRequestPhoneChangeMutation,
  useVerifyPhoneChangeMutation,
} from '@/features/account/api/queries'
import { VERIFICATION_CODE_PATTERN } from '@/features/account/schemas/accountEditSchema'
import { useCountdown } from '@/hooks/useCountdown'
import { toPhoneDigits } from '@/utils/phone'

const PHONE_PATTERN = /^01[016789]-\d{3,4}-\d{4}$/

type UsePhoneCodeVerificationOptions = {
  // 화면 형식(010-0000-0000) 번호
  phone: string
  code: string
  isVerified: boolean
  durationSeconds: number
  onCodeSent: () => void
  onVerified: (phone: string) => void
  onSendError?: (error: Error) => void
}

// 번호 인증번호 받기 → 확인 흐름의 상태, 문구·배치는 각 화면이 담당
function usePhoneCodeVerification({
  phone,
  code,
  isVerified,
  durationSeconds,
  onCodeSent,
  onVerified,
  onSendError,
}: UsePhoneCodeVerificationOptions) {
  const [sentPhone, setSentPhone] = useState<string | null>(null)
  const countdown = useCountdown()
  const requestPhoneChange = useRequestPhoneChangeMutation()
  const verifyPhoneChange = useVerifyPhoneChangeMutation()

  // 발송 후 번호를 고치면 다시 받아야 하므로 발송한 번호와 같을 때만 인증 단계 유지
  const isCodeSent = sentPhone !== null && sentPhone === phone
  const isSending = requestPhoneChange.isPending
  // 확인 중 번호를 바꾸거나 다시 받으면 늦게 온 확인 응답이 새 번호의 타이머를 멈추므로 잠금
  const isVerifying = verifyPhoneChange.isPending
  const canSendCode = PHONE_PATTERN.test(phone) && !isVerified && !isSending && !isVerifying
  const canEnterCode = isCodeSent && !isVerified
  const isExpired = canEnterCode && countdown.isExpired
  const canConfirmCode =
    canEnterCode &&
    countdown.isRunning &&
    VERIFICATION_CODE_PATTERN.test(code) &&
    !isVerifying &&
    // 재발송 성공 시 확인 결과를 reset하므로 재발송 중에는 확인 막음
    !isSending

  // 요청 중에는 reset하면 응답 처리가 끊기므로 실패한 뒤에만 지움
  function clearSendError() {
    if (requestPhoneChange.isError) {
      requestPhoneChange.reset()
    }
  }

  function clearVerifyError() {
    if (verifyPhoneChange.isError) {
      verifyPhoneChange.reset()
    }
  }

  function sendCode() {
    const requestedPhone = phone
    requestPhoneChange.mutate(toPhoneDigits(requestedPhone), {
      onSuccess: () => {
        setSentPhone(requestedPhone)
        verifyPhoneChange.reset()
        onCodeSent()
        countdown.start(durationSeconds)
      },
      onError: onSendError,
    })
  }

  function confirmCode() {
    const verifiedPhone = phone
    verifyPhoneChange.mutate(
      { phone: toPhoneDigits(verifiedPhone), code },
      {
        onSuccess: () => {
          countdown.stop()
          onVerified(verifiedPhone)
        },
      },
    )
  }

  return {
    isCodeSent,
    isVerifying,
    canSendCode,
    canEnterCode,
    canConfirmCode,
    isExpired,
    remainingSeconds: countdown.remainingSeconds,
    sendError: requestPhoneChange.error,
    verifyError: verifyPhoneChange.error,
    clearSendError,
    clearVerifyError,
    sendCode,
    confirmCode,
  }
}

export { usePhoneCodeVerification }
