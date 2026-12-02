import { describe, expect, it } from 'vitest'
import type {
  OrganizationProofFile,
  OrganizationRegisterValues,
} from '@/features/organization/types'
import { ApiError } from '@/lib/apiError'
import {
  getOrganizationEmailError,
  isCertificationComplete,
  toCreateOrganizationInput,
} from './organizationRegister'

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
const UPLOADED_FILE = {
  id: 'file-1',
  file: PDF_FILE,
  status: 'uploaded',
  fileUrl: 'https://files.test/proof.pdf',
} satisfies OrganizationProofFile

describe('isCertificationComplete', () => {
  it('메일 인증과 확인 자료 하나 이상이 있어야 완료', () => {
    expect(isCertificationComplete({ ...VALUES, proofLink: 'instagram.com/uxux' })).toBe(true)
    expect(isCertificationComplete({ ...VALUES, proofFile: UPLOADED_FILE })).toBe(true)
    expect(
      isCertificationComplete({
        ...VALUES,
        verifiedEmail: null,
        proofLink: 'instagram.com/uxux',
      }),
    ).toBe(false)
    expect(isCertificationComplete(VALUES)).toBe(false)
  })

  it('형식이 틀린 링크, 거절·실패한 파일, 올리는 중인 파일은 확인 자료로 치지 않음', () => {
    const file = { id: 'file-1', file: PDF_FILE }
    expect(isCertificationComplete({ ...VALUES, proofLink: '엥' })).toBe(false)
    expect(
      isCertificationComplete({
        ...VALUES,
        proofFile: { ...file, status: 'rejected', rejection: 'oversized' },
      }),
    ).toBe(false)
    expect(isCertificationComplete({ ...VALUES, proofFile: { ...file, status: 'failed' } })).toBe(
      false,
    )
    expect(
      isCertificationComplete({
        ...VALUES,
        proofFile: { ...file, status: 'uploading', progressPercent: 60 },
      }),
    ).toBe(false)
  })
})

describe('toCreateOrganizationInput', () => {
  it('교내면 학교를 보내고 스킴 없는 링크에 https를 붙이며, 인증한 메일을 보냄', () => {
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
      email: 'uxux@skku.edu',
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

  it('교내인데 학교를 모르거나 유형·범위·인증한 메일이 없으면 만들지 않음', () => {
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
    expect(
      toCreateOrganizationInput({
        values: { ...VALUES, verifiedEmail: null },
        schoolId: '7',
        proofFileUrl: null,
      }),
    ).toBe(null)
  })
})

describe('getOrganizationEmailError', () => {
  it.each([
    ['COMMON_400', 'EMAIL_INVALID', 'INVALID'],
    ['COMMON_400', 'EMAIL_NOT_VERIFIED', 'NOT_VERIFIED'],
    ['ORG_409', 'EMAIL_ALREADY_USED', 'ALREADY_USED'],
  ] as const)('%s %s는 %s', (code, reason, expected) => {
    expect(getOrganizationEmailError(new ApiError({ code, reason, message: '' }))).toBe(expected)
  })

  it('메일과 관계없는 거절이나 ApiError가 아니면 null', () => {
    expect(
      getOrganizationEmailError(
        new ApiError({ code: 'COMMON_400', reason: 'SCHOOL_NOT_ALLOWED', message: '' }),
      ),
    ).toBe(null)
    expect(getOrganizationEmailError(new ApiError({ code: 'ORG_429', message: '' }))).toBe(null)
    expect(getOrganizationEmailError(new Error('network'))).toBe(null)
  })
})
