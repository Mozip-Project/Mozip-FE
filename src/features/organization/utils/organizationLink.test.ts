import { describe, expect, it } from 'vitest'
import { isValidLinkInput } from './organizationLink'

describe('isValidLinkInput', () => {
  it('스킴 없는 주소와 http·https 주소는 통과', () => {
    expect(isValidLinkInput('instagram.com/uxux')).toBe(true)
    expect(isValidLinkInput(' https://uxux.kr ')).toBe(true)
    expect(isValidLinkInput('HTTP://youtube.com/@uxux')).toBe(true)
    expect(isValidLinkInput('uxux.kr:8080')).toBe(true)
  })

  it('@ 앞이 사용자 정보로 읽혀 다른 호스트로 가는 주소는 실패', () => {
    expect(isValidLinkInput('mailto:uxux@example.com')).toBe(false)
    expect(isValidLinkInput('instagram.com@evil.com')).toBe(false)
    expect(isValidLinkInput('https://user:pass@uxux.kr')).toBe(false)
  })

  it('점 없는 한 단어 호스트, http·https 외 스킴, 공백 포함 주소는 실패', () => {
    expect(isValidLinkInput('엥')).toBe(false)
    expect(isValidLinkInput('ftp://uxux.kr')).toBe(false)
    expect(isValidLinkInput('uxux kr')).toBe(false)
  })

  it('https://를 붙여 500자를 넘으면 실패', () => {
    const path = 'a'.repeat(500 - 'https://uxux.kr/'.length)

    expect(isValidLinkInput(`uxux.kr/${path}`)).toBe(true)
    expect(isValidLinkInput(`uxux.kr/${path}a`)).toBe(false)
  })
})
