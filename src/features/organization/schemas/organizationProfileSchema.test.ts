import { describe, expect, it } from 'vitest'
import {
  createOrganizationProfileSchema,
  type OrganizationProfileValues,
} from './organizationProfileSchema'

const FILLED_VALUES = {
  logo: new File(['logo'], 'logo.png', { type: 'image/png' }),
  introduction: 'UI/UX 디자인 동아리',
  categories: ['디자인 · 미디어'],
  keywords: ['UX'],
  links: [{ url: 'instagram.com/sample' }],
} satisfies OrganizationProfileValues

function isValid(
  values: OrganizationProfileValues,
  { isStudentCouncil = false, hasSavedLogo = false } = {},
) {
  return createOrganizationProfileSchema({ isStudentCouncil, hasSavedLogo }).safeParse(values)
    .success
}

describe('createOrganizationProfileSchema', () => {
  it('필수 항목을 모두 채우면 통과', () => {
    expect(isValid(FILLED_VALUES)).toBe(true)
  })

  it('활동 분야는 학생회 외에만 필수', () => {
    const withoutCategories = { ...FILLED_VALUES, categories: [] }

    expect(isValid(withoutCategories)).toBe(false)
    expect(isValid(withoutCategories, { isStudentCouncil: true })).toBe(true)
  })

  it('새 로고가 없으면 저장된 로고가 있을 때만 통과', () => {
    const withoutNewLogo = { ...FILLED_VALUES, logo: null }

    expect(isValid(withoutNewLogo)).toBe(false)
    expect(isValid(withoutNewLogo, { hasSavedLogo: true })).toBe(true)
  })
})
