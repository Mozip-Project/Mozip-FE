type SignupValues = {
  // 화면 형식(010-0000-0000) 번호
  phone: string
  verificationCode: string
  verifiedPhone: string | null
  isServiceTermsAgreed: boolean
  isPrivacyTermsAgreed: boolean
  isMarketingAgreed: boolean
}

type TermsAgreementName = 'isServiceTermsAgreed' | 'isPrivacyTermsAgreed' | 'isMarketingAgreed'

export type { SignupValues, TermsAgreementName }
