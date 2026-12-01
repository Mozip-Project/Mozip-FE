import { describe, expect, it } from 'vitest'
import { fillMessageVariables } from './messageVariable'

describe('fillMessageVariables', () => {
  it('값이 있는 변수를 바꿈', () => {
    expect(
      fillMessageVariables('{이름}님, {포지션} 합격입니다.', { 이름: '김모집', 포지션: '디자인' }),
    ).toBe('김모집님, 디자인 합격입니다.')
  })

  it('같은 변수가 여러 번 나오면 모두 바꿈', () => {
    expect(fillMessageVariables('{이름} / {이름}', { 이름: '김모집' })).toBe('김모집 / 김모집')
  })

  it('값이 없는 변수는 그대로 유지', () => {
    expect(fillMessageVariables('{면접 일시}에 만나요', { 이름: '김모집' })).toBe(
      '{면접 일시}에 만나요',
    )
  })

  it('객체 기본 속성 이름도 변수로 보지 않음', () => {
    expect(fillMessageVariables('{constructor} 안내', {})).toBe('{constructor} 안내')
  })
})
