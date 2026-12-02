import { describe, expect, it } from 'vitest'
import { getDomainCompletion, isSchoolEmail } from './schoolEmail'

describe('isSchoolEmail', () => {
  it('학교 도메인과 같은 메일만 통과', () => {
    expect(isSchoolEmail('mozip@g.skku.edu', 'g.skku.edu')).toBe(true)
    expect(isSchoolEmail('mozip@G.SKKU.EDU', 'g.skku.edu')).toBe(true)
    expect(isSchoolEmail('mozip@skku.edu', 'g.skku.edu')).toBe(false)
    expect(isSchoolEmail('mozip@gmail.com', 'g.skku.edu')).toBe(false)
  })

  it('아이디나 도메인이 비면 실패', () => {
    expect(isSchoolEmail('mozip', 'g.skku.edu')).toBe(false)
    expect(isSchoolEmail('@g.skku.edu', 'g.skku.edu')).toBe(false)
    expect(isSchoolEmail('mozip@', 'g.skku.edu')).toBe(false)
  })

  it('도메인이 없는 직접 입력 학교는 메일 형식만 확인', () => {
    expect(isSchoolEmail('mozip@mozip.ac.kr', null)).toBe(true)
    expect(isSchoolEmail('mozip@mozip', null)).toBe(false)
    expect(isSchoolEmail('mo zip@mozip.ac.kr', null)).toBe(false)
  })
})

describe('getDomainCompletion', () => {
  it('아이디만 입력했으면 @부터 도메인 전체', () => {
    expect(getDomainCompletion('mozip', 'g.skku.edu')).toEqual({
      suffix: '@g.skku.edu',
      completedEmail: 'mozip@g.skku.edu',
    })
  })

  it('@ 뒤가 도메인 앞부분이면 남은 부분만, 대소문자 무관', () => {
    expect(getDomainCompletion('mozip@', 'g.skku.edu')).toEqual({
      suffix: 'g.skku.edu',
      completedEmail: 'mozip@g.skku.edu',
    })
    expect(getDomainCompletion('mozip@G.S', 'g.skku.edu')).toEqual({
      suffix: 'kku.edu',
      completedEmail: 'mozip@g.skku.edu',
    })
  })

  it('다른 도메인·완성된 메일·아이디 없음·빈 입력·도메인 없는 학교면 없음', () => {
    expect(getDomainCompletion('mozip@gmail', 'g.skku.edu')).toBeNull()
    expect(getDomainCompletion('mozip@g.skku.edu', 'g.skku.edu')).toBeNull()
    expect(getDomainCompletion('@g.s', 'g.skku.edu')).toBeNull()
    expect(getDomainCompletion('', 'g.skku.edu')).toBeNull()
    expect(getDomainCompletion('mozip', null)).toBeNull()
  })
})
