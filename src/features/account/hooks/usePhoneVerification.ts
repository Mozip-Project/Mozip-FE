import { useState, type ChangeEvent } from 'react'
import { useController, type Control } from 'react-hook-form'
import {
  useRequestPhoneChangeMutation,
  useVerifyPhoneChangeMutation,
} from '@/features/account/api/queries'
import {
  VERIFICATION_CODE_PATTERN,
  type AccountEditValues,
} from '@/features/account/schemas/accountEditSchema'
import { getServerErrorMessage } from '@/features/account/utils/accountEdit'
import { useCountdown } from '@/hooks/useCountdown'
import { formatRemainingTime } from '@/utils/date'
import { formatPhoneNumber, toPhoneDigits } from '@/utils/phone'

// 서버 requestPhoneChange 설명의 인증번호 유효 시간(5분)
const VERIFICATION_DURATION_SECONDS = 300
const PHONE_PATTERN = /^01[016789]-\d{3,4}-\d{4}$/
const CODE_SENT_MESSAGE = '인증번호가 발송되었습니다.'
const VERIFIED_MESSAGE = '인증이 완료되었습니다.'
// TODO: 서버는 불일치·만료를 false로만 알려 문구 디자인 확인 필요
const CODE_MISMATCH_MESSAGE = '인증번호가 일치하지 않거나 만료되었습니다.'

type UsePhoneVerificationOptions = {
  control: Control<AccountEditValues>
  isVerified: boolean
  onVerified: (phone: string) => void
}

// 새 번호 입력 → 인증번호 받기 → 확인 흐름의 상태와 핸들러, 화면은 phoneSection이 담당
function usePhoneVerification({ control, isVerified, onVerified }: UsePhoneVerificationOptions) {
  const { field: newPhoneField } = useController({ control, name: 'newPhone' })
  const { field: codeField, fieldState: codeState } = useController({
    control,
    name: 'verificationCode',
  })
  const [sentPhone, setSentPhone] = useState<string | null>(null)
  const countdown = useCountdown()
  const requestPhoneChange = useRequestPhoneChangeMutation()
  const verifyPhoneChange = useVerifyPhoneChangeMutation()

  const newPhone = newPhoneField.value
  const isChangingPhone = newPhone !== ''
  // 발송 후 번호를 고치면 다시 받아야 하므로 발송한 번호와 같을 때만 인증 단계 유지
  const isCodeSent = sentPhone !== null && sentPhone === newPhone
  // 확인 중 번호를 바꾸거나 다시 받으면 늦게 온 확인 응답이 새 번호의 타이머를 멈추므로 잠금
  const isVerifying = verifyPhoneChange.isPending
  const canSendCode =
    PHONE_PATTERN.test(newPhone) && !isVerified && !requestPhoneChange.isPending && !isVerifying
  const canEnterCode = isCodeSent && !isVerified
  const canConfirmCode =
    canEnterCode &&
    countdown.isRunning &&
    VERIFICATION_CODE_PATTERN.test(codeField.value) &&
    !isVerifying &&
    // 재발송 성공 시 확인 결과를 reset하므로 재발송 중에는 확인 막음
    !requestPhoneChange.isPending

  // 서버 오류는 요청 결과에서 읽고, 입력을 고치면 reset으로 지움
  const phoneErrorMessage = requestPhoneChange.error
    ? getServerErrorMessage(requestPhoneChange.error)
    : undefined
  const isCodeMismatch = verifyPhoneChange.data === false
  let codeErrorMessage: string | undefined
  if (verifyPhoneChange.error) {
    codeErrorMessage = getServerErrorMessage(verifyPhoneChange.error)
  } else if (isCodeMismatch) {
    codeErrorMessage = CODE_MISMATCH_MESSAGE
  }
  const phoneHelper = phoneErrorMessage ?? (isCodeSent ? CODE_SENT_MESSAGE : undefined)
  const codeError = codeErrorMessage ?? codeState.error?.message
  const remainingTimeMessage = canEnterCode
    ? `남은 시간 ${formatRemainingTime(countdown.remainingSeconds)}`
    : undefined

  let verificationStatus = ''
  if (isVerified) {
    verificationStatus = VERIFIED_MESSAGE
  } else if (isCodeSent) {
    verificationStatus = CODE_SENT_MESSAGE
  }

  // 요청 중에는 reset하면 응답 처리가 끊기므로 실패한 뒤에만 지움
  function handleNewPhoneChange(event: ChangeEvent<HTMLInputElement>) {
    if (requestPhoneChange.isError) {
      requestPhoneChange.reset()
    }
    newPhoneField.onChange(formatPhoneNumber(event.target.value))
  }

  function handleCodeChange(event: ChangeEvent<HTMLInputElement>) {
    if (verifyPhoneChange.isError || isCodeMismatch) {
      verifyPhoneChange.reset()
    }
    codeField.onChange(event.target.value.replace(/\D/g, ''))
  }

  function handleSendCode() {
    const phone = newPhone
    requestPhoneChange.mutate(toPhoneDigits(phone), {
      onSuccess: () => {
        setSentPhone(phone)
        verifyPhoneChange.reset()
        codeField.onChange('')
        countdown.start(VERIFICATION_DURATION_SECONDS)
      },
    })
  }

  function handleConfirmCode() {
    const phone = newPhone
    verifyPhoneChange.mutate(
      { phone: toPhoneDigits(phone), code: codeField.value },
      {
        onSuccess: (isVerified) => {
          if (!isVerified) {
            return
          }
          countdown.stop()
          onVerified(phone)
        },
      },
    )
  }

  return {
    newPhoneField,
    codeField,
    isChangingPhone,
    isVerifying,
    canSendCode,
    canEnterCode,
    canConfirmCode,
    phoneHelper,
    isPhoneInvalid: phoneErrorMessage !== undefined,
    codeHelper: codeError ?? remainingTimeMessage,
    isCodeInvalid: codeError !== undefined,
    verificationStatus,
    handleNewPhoneChange,
    handleCodeChange,
    handleSendCode,
    handleConfirmCode,
  }
}

export { usePhoneVerification }
