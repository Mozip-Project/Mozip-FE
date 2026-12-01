import { describe, expect, it } from 'vitest'
import type { OrganizationRegisterValues } from '@/features/organization/types'
import { isCertificationComplete, toCreateOrganizationInput } from './organizationRegister'

const VALUES = {
  name: ' UXUX ',
  checkedName: 'UXUX',
  type: 'CLUB',
  scope: 'CAMPUS',
  email: 'uxux@skku.edu',
  emailCode: '',
  verifiedEmail: 'uxux@skku.edu',
  proofLink: '',
  proofFile: null,
} satisfies OrganizationRegisterValues

const PDF_FILE = new File(['proof'], 'proof.pdf', { type: 'application/pdf' })

describe('isCertificationComplete', () => {
  it('메일 인증과 확인 자료 하나 이상이 있어야 완료', () => {
    expect(isCertificationComplete({ ...VALUES, proofLink: 'instagram.com/uxux' })).toBe(true)
    expect(
      isCertificationComplete({ ...VALUES, proofFile: { file: PDF_FILE, rejection: null } }),
    ).toBe(true)
    expect(
      isCertificationComplete({
        ...VALUES,
        verifiedEmail: null,
        proofLink: 'instagram.com/uxux',
      }),
    ).toBe(false)
    expect(isCertificationComplete(VALUES)).toBe(false)
  })

  it('형식이 틀린 링크나 거절된 파일은 확인 자료로 치지 않음', () => {
    expect(isCertificationComplete({ ...VALUES, proofLink: '엥' })).toBe(false)
    expect(
      isCertificationComplete({ ...VALUES, proofFile: { file: PDF_FILE, rejection: 'oversized' } }),
    ).toBe(false)
  })
})

describe('toCreateOrganizationInput', () => {
  it('교내면 학교를 보내고 스킴 없는 링크에 https를 붙임', () => {
    expect(
      toCreateOrganizationInput({
        values: { ...VALUES, proofLink: ' instagram.com/uxux ' },
        schoolId: '7',
        proofFileUrl: null,
      }),
    ).toEqual({
      name: 'UXUX',
      type: 'CLUB',
      scope: 'CAMPUS',
      schoolId: '7',
      noTeam: false,
      proofLink: 'https://instagram.com/uxux',
      proofFileUrl: null,
    })
  })

  it('연합이면 학교를 보내지 않고, 틀린 링크는 빼고 파일 주소만 보냄', () => {
    expect(
      toCreateOrganizationInput({
        values: { ...VALUES, scope: 'UNION', proofLink: '엥' },
        schoolId: '7',
        proofFileUrl: 'https://files.test/proof.pdf',
      }),
    ).toMatchObject({
      scope: 'UNION',
      schoolId: null,
      proofLink: null,
      proofFileUrl: 'https://files.test/proof.pdf',
    })
  })

  it('교내인데 학교를 모르거나 유형·범위가 없으면 만들지 않음', () => {
    expect(toCreateOrganizationInput({ values: VALUES, schoolId: null, proofFileUrl: null })).toBe(
      null,
    )
    expect(
      toCreateOrganizationInput({
        values: { ...VALUES, type: null },
        schoolId: '7',
        proofFileUrl: null,
      }),
    ).toBe(null)
  })
})
