import { z } from 'zod'
import type { SignupValues } from '@/features/auth/types'

// 서버 signup 이름 상한
const NAME_MAX_LENGTH = 50
// 서버 signup 비밀번호 상한, 입력 칸 maxLength와 같은 값
const PASSWORD_MAX_LENGTH = 64
// Figma 규칙은 특수문자까지 필수(서버는 영문·숫자만), 서버처럼 한글 등 ASCII 밖 문자 불가
const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9])[\x20-\x7E]{8,64}$/

const NAME_REQUIRED_MESSAGE = '이름을 입력해 주세요'
const PASSWORD_RULE_MESSAGE = '영문, 숫자, 특수문자를 모두 포함해 8자 이상 입력해 주세요.'
const PASSWORD_MISMATCH_MESSAGE = '비밀번호가 일치하지 않아요.'

const selectedSchoolSchema = z.object({
  id: z.string().nullable(),
  name: z.string(),
  emailDomain: z.string().nullable(),
})

// 1·2단계 값은 각 단계 버튼이 조건을 확인해 여기서는 형태만, 규칙은 기본정보 단계 칸만
const signupSchema = z
  .object({
    phone: z.string(),
    verificationCode: z.string(),
    verifiedPhone: z.string().nullable(),
    isServiceTermsAgreed: z.boolean(),
    isPrivacyTermsAgreed: z.boolean(),
    isMarketingAgreed: z.boolean(),
    schoolQuery: z.string(),
    school: selectedSchoolSchema.nullable(),
    schoolEmail: z.string(),
    schoolEmailCode: z.string(),
    verifiedSchoolEmail: z.string().nullable(),
    profileImage: z.instanceof(File).nullable(),
    name: z.string().trim().min(1, NAME_REQUIRED_MESSAGE).max(NAME_MAX_LENGTH),
    password: z.string().regex(PASSWORD_PATTERN, PASSWORD_RULE_MESSAGE),
    passwordConfirm: z.string(),
  })
  .refine(({ password, passwordConfirm }) => password === passwordConfirm, {
    path: ['passwordConfirm'],
    message: PASSWORD_MISMATCH_MESSAGE,
  }) satisfies z.ZodType<SignupValues>

// 입력 중 조건 충족 표시용, 폼 검증과 같은 규칙
function isPasswordValid(password: string) {
  return PASSWORD_PATTERN.test(password)
}

export { NAME_MAX_LENGTH, PASSWORD_MAX_LENGTH, isPasswordValid, signupSchema }
