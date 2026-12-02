const LINK_URL_MAX_LENGTH = 500
const SCHEME_PATTERN = /^[a-z][a-z\d+.-]*:\/\//i

// 서버 저장 규칙: 스킴이 없으면 https://를 붙이고, http(s)·호스트 있음·500자 이하만 허용
// 서버가 거절하는 "엥" 같은 한 단어 호스트와, mailto:a@b.com처럼 @ 앞이 사용자 정보로 읽히는 주소 거절
function isValidLinkInput(input: string) {
  const trimmedInput = input.trim()
  const url = SCHEME_PATTERN.test(trimmedInput) ? trimmedInput : `https://${trimmedInput}`

  if (url.length > LINK_URL_MAX_LENGTH) {
    return false
  }
  try {
    const { protocol, hostname, username, password } = new URL(url)
    const hasUserInfo = username !== '' || password !== ''
    return (protocol === 'http:' || protocol === 'https:') && hostname.includes('.') && !hasUserInfo
  } catch {
    return false
  }
}

export { isValidLinkInput }
