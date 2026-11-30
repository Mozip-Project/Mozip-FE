import { z } from 'zod'

// 상한 64자는 서버 changePassword 규칙, 입력 칸 maxLength와 같은 값
const PASSWORD_MAX_LENGTH = 64
// 명세 changePassword 규칙(회원가입과 같음): 8~64자, 영문과 숫자 포함
const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d).{8,64}$/
const VERIFICATION_CODE_PATTERN = /^\d{6}$/

const PASSWORD_RULE_MESSAGE = '영문/숫자 포함 8자 이상 입력해 주세요'
const PASSWORD_MISMATCH_MESSAGE = '비밀번호가 일치하지 않습니다'
const CURRENT_PASSWORD_REQUIRED_MESSAGE = '현재 비밀번호를 입력해 주세요'
const VERIFICATION_CODE_MESSAGE = '인증번호 6자리를 입력해 주세요'
const NAME_REQUIRED_MESSAGE = '이름을 입력해 주세요'

const accountEditSchema = z
  .object({
    profileImage: z.instanceof(File).nullable(),
    // 저장된 프로필 사진을 지우고 기본 아바타로 되돌림
    isProfileImageRemoved: z.boolean(),
    name: z.string().trim().min(1, NAME_REQUIRED_MESSAGE),
    newPhone: z.string(),
    verificationCode: z
      .string()
      .regex(VERIFICATION_CODE_PATTERN, VERIFICATION_CODE_MESSAGE)
      .or(z.literal('')),
    currentPassword: z.string(),
    newPassword: z.string().regex(PASSWORD_PATTERN, PASSWORD_RULE_MESSAGE).or(z.literal('')),
    newPasswordConfirm: z.string(),
  })
  .superRefine(({ currentPassword, newPassword, newPasswordConfirm }, context) => {
    const isChangingPassword = Boolean(currentPassword || newPassword || newPasswordConfirm)

    if (!isChangingPassword) {
      return
    }

    if (!currentPassword) {
      context.addIssue({
        code: 'custom',
        path: ['currentPassword'],
        message: CURRENT_PASSWORD_REQUIRED_MESSAGE,
      })
    }

    if (!newPassword) {
      context.addIssue({ code: 'custom', path: ['newPassword'], message: PASSWORD_RULE_MESSAGE })
    }

    if (newPasswordConfirm !== newPassword) {
      context.addIssue({
        code: 'custom',
        path: ['newPasswordConfirm'],
        message: PASSWORD_MISMATCH_MESSAGE,
      })
    }
  })

type AccountEditValues = z.infer<typeof accountEditSchema>

// 처음 불러온 값과 저장 뒤 초기화에 같이 사용, 이름만 서버 값으로 채움
function createAccountEditValues(name: string): AccountEditValues {
  return {
    profileImage: null,
    isProfileImageRemoved: false,
    name,
    newPhone: '',
    verificationCode: '',
    currentPassword: '',
    newPassword: '',
    newPasswordConfirm: '',
  }
}

export {
  PASSWORD_MAX_LENGTH,
  PASSWORD_RULE_MESSAGE,
  VERIFICATION_CODE_PATTERN,
  accountEditSchema,
  createAccountEditValues,
}
export type { AccountEditValues }
