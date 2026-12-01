type SelectedSchool = {
  // 직접 입력한 학교는 null
  id: string | null
  name: string
  emailDomain: string | null
}

type SignupValues = {
  // 화면 형식(010-0000-0000) 번호
  phone: string
  verificationCode: string
  verifiedPhone: string | null
  isServiceTermsAgreed: boolean
  isPrivacyTermsAgreed: boolean
  isMarketingAgreed: boolean
  schoolQuery: string
  school: SelectedSchool | null
  schoolEmail: string
  schoolEmailCode: string
  verifiedSchoolEmail: string | null
  profileImage: File | null
  name: string
  password: string
  passwordConfirm: string
}

type TermsAgreementName = 'isServiceTermsAgreed' | 'isPrivacyTermsAgreed' | 'isMarketingAgreed'

export type { SelectedSchool, SignupValues, TermsAgreementName }
