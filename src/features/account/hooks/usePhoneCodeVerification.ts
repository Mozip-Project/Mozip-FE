import {
  useRequestPhoneChangeMutation,
  useVerifyPhoneChangeMutation,
} from '@/features/account/api/queries'
import { useCodeVerification } from '@/hooks/useCodeVerification'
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

// 번호 인증 API 연결, 흐름 상태는 useCodeVerification
function usePhoneCodeVerification({ phone, ...options }: UsePhoneCodeVerificationOptions) {
  return useCodeVerification({
    ...options,
    target: phone,
    isTargetValid: PHONE_PATTERN.test(phone),
    sendMutation: useRequestPhoneChangeMutation(),
    toSendVariables: toPhoneDigits,
    verifyMutation: useVerifyPhoneChangeMutation(),
    toVerifyVariables: (targetPhone, code) => ({ phone: toPhoneDigits(targetPhone), code }),
  })
}

export { usePhoneCodeVerification }
