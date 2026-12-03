import { describe, expect, it } from 'vitest'
import {
  parseActivityTableContent,
  toActivityColumns,
  toActivityTableContent,
} from './activityTable'

describe('toActivityColumns', () => {
  it('아는 열 이름만 공고 작성의 열 순서대로, 열 이름이 없으면 빈 목록', () => {
    expect(toActivityColumns(['주요 성과', '활동명', '모르는 열', '역할'])).toEqual([
      'name',
      'role',
      'achievement',
    ])
    expect(toActivityColumns(null)).toEqual([])
  })
})

describe('toActivityTableContent', () => {
  it('행마다 열 순서대로 값을 채우고 끈 항목은 빼며, 모두 빈 행은 제외', () => {
    const content = toActivityTableContent(
      [
        { name: '동아리', period: '2025.03 ~ 2025.06', role: '팀장', achievement: '' },
        { name: ' ', role: '' },
        { role: '디자인' },
      ],
      ['name', 'role'],
    )

    expect(content).toBe(
      JSON.stringify([
        ['동아리', '팀장'],
        ['', '디자인'],
      ]),
    )
  })

  it('남는 행이 없으면 null', () => {
    expect(toActivityTableContent([{ name: '' }], ['name'])).toBeNull()
  })
})

describe('parseActivityTableContent', () => {
  it('행의 값을 열 순서대로 항목에 넣고 모자란 칸은 빈 문자열', () => {
    expect(
      parseActivityTableContent(JSON.stringify([['동아리', '팀장'], ['스터디']]), ['name', 'role']),
    ).toEqual([
      { name: '동아리', role: '팀장' },
      { name: '스터디', role: '' },
    ])
  })

  it('비었거나 JSON이 아니거나 문자열 배열의 배열이 아니면 빈 목록', () => {
    expect(parseActivityTableContent(null, ['name'])).toEqual([])
    expect(parseActivityTableContent('{', ['name'])).toEqual([])
    expect(parseActivityTableContent(JSON.stringify([{ name: '동아리' }]), ['name'])).toEqual([])
    expect(parseActivityTableContent(JSON.stringify({ name: '동아리' }), ['name'])).toEqual([])
    expect(parseActivityTableContent(JSON.stringify([[1]]), ['name'])).toEqual([])
  })
})
