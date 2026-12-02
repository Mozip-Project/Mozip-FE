import { useState } from 'react'
import { useCountdown } from './useCountdown'
import type { UseMutationResult } from '@tanstack/react-query'

const VERIFICATION_CODE_PATTERN = /^\d{6}$/

type UseCodeVerificationOptions<TSendVariables, TVerifyVariables> = {
  // 인증번호를 받을 번호·메일
  target: string
  code: string
  isTargetValid: boolean
  isVerified: boolean
  durationSeconds: number
  sendMutation: UseMutationResult<unknown, Error, TSendVariables>
  toSendVariables: (target: string) => TSendVariables
  // 불일치·만료를 에러 대신 false로 주는 API도 같이 처리
  verifyMutation: UseMutationResult<boolean, Error, TVerifyVariables>
  toVerifyVariables: (target: string, code: string) => TVerifyVariables
  onCodeSent: () => void
  onVerified: (target: string) => void
  onSendError?: (error: Error) => void
}

// 인증번호 받기 → 확인 흐름의 상태, 문구·배치는 각 화면이 담당
function useCodeVerification<TSendVariables, TVerifyVariables>({
  target,
  code,
  isTargetValid,
  isVerified,
  durationSeconds,
  sendMutation,
  toSendVariables,
  verifyMutation,
  toVerifyVariables,
  onCodeSent,
  onVerified,
  onSendError,
}: UseCodeVerificationOptions<TSendVariables, TVerifyVariables>) {
  const [sentTarget, setSentTarget] = useState<string | null>(null)
  // 다시 받을 때마다 늘어 발송 결과 조회를 새로 시작하는 데 사용
  const [sendCount, setSendCount] = useState(0)
  const countdown = useCountdown()

  // 발송 후 대상을 고치면 다시 받아야 하므로 발송한 대상과 같을 때만 인증 단계 유지
  const isCodeSent = sentTarget !== null && sentTarget === target
  const isSending = sendMutation.isPending
  // 확인 중 대상을 바꾸거나 다시 받으면 늦게 온 확인 응답이 새 타이머를 멈추므로 잠금
  const isVerifying = verifyMutation.isPending
  const canSendCode = isTargetValid && !isVerified && !isSending && !isVerifying
  const canEnterCode = isCodeSent && !isVerified
  const isExpired = canEnterCode && countdown.isExpired
  const isCodeMismatch = verifyMutation.data === false
  const canConfirmCode =
    canEnterCode &&
    countdown.isRunning &&
    VERIFICATION_CODE_PATTERN.test(code) &&
    !isVerifying &&
    // 재발송 성공 시 확인 결과를 reset하므로 재발송 중에는 확인 막음
    !isSending

  // 요청 중에는 reset하면 응답 처리가 끊기므로 끝난 뒤에만 지움
  function clearSendError() {
    if (sendMutation.isError) {
      sendMutation.reset()
    }
  }

  function clearVerifyResult() {
    if (verifyMutation.isError || isCodeMismatch) {
      verifyMutation.reset()
    }
  }

  function sendCode() {
    const requestedTarget = target
    sendMutation.mutate(toSendVariables(requestedTarget), {
      onSuccess: () => {
        setSentTarget(requestedTarget)
        setSendCount((previous) => previous + 1)
        verifyMutation.reset()
        onCodeSent()
        countdown.start(durationSeconds)
      },
      onError: onSendError,
    })
  }

  function confirmCode() {
    const verifyTarget = target
    verifyMutation.mutate(toVerifyVariables(verifyTarget, code), {
      onSuccess: (isMatched) => {
        if (!isMatched) {
          return
        }
        countdown.stop()
        onVerified(verifyTarget)
      },
    })
  }

  return {
    isCodeSent,
    sendCount,
    isSending,
    isVerifying,
    canSendCode,
    canEnterCode,
    canConfirmCode,
    isExpired,
    isCodeMismatch,
    remainingSeconds: countdown.remainingSeconds,
    sendError: sendMutation.error,
    verifyError: verifyMutation.error,
    clearSendError,
    clearVerifyResult,
    sendCode,
    confirmCode,
  }
}

export { useCodeVerification }
