// Figma 공고 상세 기준 도메인별 링크 이름, 그 외는 '웹사이트'
const LINK_LABEL_BY_DOMAIN = [
  { domain: 'instagram.com', label: '인스타그램' },
  { domain: 'youtube.com', label: '유튜브' },
  { domain: 'notion.site', label: '노션' },
] as const

const DEFAULT_LINK_LABEL = '웹사이트'

function getHostname(url: string) {
  try {
    return new URL(url).hostname
  } catch {
    return null
  }
}

function getOrganizationLinkLabel(url: string) {
  const hostname = getHostname(url)

  if (!hostname) {
    return DEFAULT_LINK_LABEL
  }

  const matched = LINK_LABEL_BY_DOMAIN.find(
    ({ domain }) => hostname === domain || hostname.endsWith(`.${domain}`),
  )

  return matched?.label ?? DEFAULT_LINK_LABEL
}

// 단체 설정 입력이 주소 형식을 강제하지 않아 http(s) 주소일 때만 링크로 사용
function isHttpUrl(url: string) {
  try {
    const { protocol } = new URL(url)

    return protocol === 'http:' || protocol === 'https:'
  } catch {
    return false
  }
}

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

// 화면 표시용 주소, 프로토콜과 www. 제거
function formatLinkAddress(url: string) {
  return url.replace(/^https?:\/\//, '').replace(/^www\./, '')
}

export { formatLinkAddress, getOrganizationLinkLabel, isHttpUrl, isValidLinkInput }
