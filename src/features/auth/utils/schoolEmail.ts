const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// 학교 도메인이 있으면 그 도메인 메일만, 직접 입력한 학교면 메일 형식만 확인
function isSchoolEmail(email: string, emailDomain: string | null) {
  if (!EMAIL_PATTERN.test(email)) {
    return false
  }
  if (!emailDomain) {
    return true
  }
  const domain = email.slice(email.lastIndexOf('@') + 1)
  return domain.toLowerCase() === emailDomain.toLowerCase()
}

type DomainCompletion = {
  // 입력한 글자 뒤에 회색으로 이어 보여 줄 남은 부분
  suffix: string
  completedEmail: string
}

// 아이디만 입력했거나 @ 뒤가 학교 도메인의 앞부분일 때 남은 도메인 채우기
function getDomainCompletion(email: string, emailDomain: string | null): DomainCompletion | null {
  if (!emailDomain || email === '') {
    return null
  }

  const atIndex = email.indexOf('@')
  if (atIndex === -1) {
    return { suffix: `@${emailDomain}`, completedEmail: `${email}@${emailDomain}` }
  }

  const localPart = email.slice(0, atIndex)
  const typedDomain = email.slice(atIndex + 1)
  const isDomainPrefix = emailDomain.toLowerCase().startsWith(typedDomain.toLowerCase())
  if (localPart === '' || !isDomainPrefix || typedDomain.length === emailDomain.length) {
    return null
  }
  return {
    suffix: emailDomain.slice(typedDomain.length),
    completedEmail: `${localPart}@${emailDomain}`,
  }
}

export { getDomainCompletion, isSchoolEmail }
export type { DomainCompletion }
