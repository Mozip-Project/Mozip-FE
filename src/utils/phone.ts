const PHONE_PATTERN = /^01[016789]-\d{3,4}-\d{4}$/

const PHONE_MAX_DIGITS = 11
const AREA_CODE_LENGTH = 3

// 010은 항상 11자리라 입력 중에도 3-4-4, 그 외 번호는 10자리 3-3-4·11자리 3-4-4
function getMiddleLength(digits: string) {
  return digits.startsWith('010') || digits.length === PHONE_MAX_DIGITS ? 4 : 3
}

function formatPhoneNumber(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, PHONE_MAX_DIGITS)
  const middleEnd = AREA_CODE_LENGTH + getMiddleLength(digits)

  if (digits.length <= AREA_CODE_LENGTH) {
    return digits
  }

  if (digits.length <= middleEnd) {
    return `${digits.slice(0, AREA_CODE_LENGTH)}-${digits.slice(AREA_CODE_LENGTH)}`
  }

  return `${digits.slice(0, AREA_CODE_LENGTH)}-${digits.slice(AREA_CODE_LENGTH, middleEnd)}-${digits.slice(middleEnd)}`
}

// 국번이 덜 입력된 번호는 가릴 가운데가 없어 포맷 결과 그대로 사용
function maskPhoneNumber(value: string) {
  const formatted = formatPhoneNumber(value)
  const [areaCode, middle, last] = formatted.split('-')

  if (middle === undefined || last === undefined) {
    return formatted
  }

  return `${areaCode}-${'*'.repeat(middle.length)}-${last}`
}

// 서버 로그인 ID처럼 숫자만 남김
// 화면 형식(010-0000-0000) 휴대폰 번호인지
function isFormattedPhoneNumber(value: string) {
  return PHONE_PATTERN.test(value)
}

function toPhoneDigits(value: string) {
  return value.replace(/\D/g, '')
}

export { formatPhoneNumber, isFormattedPhoneNumber, maskPhoneNumber, toPhoneDigits }
