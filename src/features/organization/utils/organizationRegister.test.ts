import { describe, expect, it } from 'vitest'
import type {
  OrganizationProofFile,
  OrganizationRegisterValues,
} from '@/features/organization/types'
import { ApiError } from '@/lib/apiError'
import {
  getOrganizationEmailError,
  getProofFileKey,
  isCertificationComplete,
  toCreateOrganizationInput,
  toRejectedRegisterValues,
  toResubmitOrganizationInput,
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
  fileKey: 'org_proof/proof.pdf',
} satisfies OrganizationProofFile

describe('getProofFileKey', () => {
  it('새로 올린 파일과 이전에 올려 둔 파일은 그 키를 보냄', () => {
    expect(getProofFileKey(UPLOADED_FILE)).toBe('org_proof/proof.pdf')
    expect(
      getProofFileKey({
        id: 'saved',
        status: 'saved',
        name: '증빙.pdf',
        fileKey: 'org_proof/old.pdf',
      }),
    ).toBe('org_proof/old.pdf')
  })

  it('파일이 없거나 올리는 중·실패한 파일, 키 없는 예전 파일은 null', () => {
    expect(getProofFileKey(null)).toBe(null)
    expect(
      getProofFileKey({ id: 'file-1', file: PDF_FILE, status: 'uploading', progressPercent: 60 }),
    ).toBe(null)
    expect(getProofFileKey({ id: 'file-1', file: PDF_FILE, status: 'failed' })).toBe(null)
    expect(getProofFileKey({ id: 'saved', status: 'saved', name: '증빙.pdf', fileKey: null })).toBe(
      null,
    )
  })
})

describe('isCertificationComplete', () => {
  it('메일 인증과 확인 자료 하나 이상이 있어야 완료', () => {
    expect(isCertificationComplete({ ...VALUES, proofLink: 'instagram.com/uxux' })).toBe(true)
    expect(isCertificationComplete({ ...VALUES, proofFile: UPLOADED_FILE })).toBe(true)
    expect(
      isCertificationComplete({
        ...VALUES,
        proofFile: {
          id: 'saved',
          status: 'saved',
          name: '증빙.pdf',
          fileKey: 'org_proof/proof.pdf',
        },
      }),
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
        proofFileKey: null,
      }),
    ).toEqual({
      name: 'UXUX',
      type: 'CLUB',
      scope: 'CAMPUS',
      schoolId: '7',
      noTeam: false,
      proofLink: 'https://instagram.com/uxux',
      proofFileKey: null,
      email: 'uxux@skku.edu',
    })
  })

  it('연합이면 학교를 보내지 않고, 틀린 링크는 빼고 파일 주소만 보냄', () => {
    expect(
      toCreateOrganizationInput({
        values: { ...VALUES, scope: 'UNION', proofLink: '엥' },
        schoolId: '7',
        proofFileKey: 'org_proof/proof.pdf',
      }),
    ).toMatchObject({
      scope: 'UNION',
      schoolId: null,
      proofLink: null,
      proofFileKey: 'org_proof/proof.pdf',
    })
  })

  it('교내인데 학교를 모르거나 유형·범위·인증한 메일이 없으면 만들지 않음', () => {
    expect(toCreateOrganizationInput({ values: VALUES, schoolId: null, proofFileKey: null })).toBe(
      null,
    )
    expect(
      toCreateOrganizationInput({
        values: { ...VALUES, type: null },
        schoolId: '7',
        proofFileKey: null,
      }),
    ).toBe(null)
    expect(
      toCreateOrganizationInput({
        values: { ...VALUES, verifiedEmail: null },
        schoolId: '7',
        proofFileKey: null,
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

describe('toResubmitOrganizationInput', () => {
  it('생성 입력과 같되 팀 사용 여부(noTeam)는 보내지 않음', () => {
    const input = toResubmitOrganizationInput({
      values: VALUES,
      schoolId: '7',
      proofFileKey: 'org_proof/proof.pdf',
    })
    expect(input).toMatchObject({ name: 'UXUX', schoolId: '7', email: 'uxux@skku.edu' })
    expect(input).not.toHaveProperty('noTeam')
  })
})

describe('toRejectedRegisterValues', () => {
  const REJECTED = {
    name: 'UXUX',
    type: 'CLUB',
    scope: 'UNION',
    email: 'uxux@gmail.com',
    proofLink: 'https://instagram.com/uxux',
    proofFileUrl: 'https://files.test/organization-proof/UXUX%20%EB%93%B1%EB%A1%9D%EC%A6%9D.pdf',
    proofFileKey: 'org_proof/UXUX 등록증.pdf',
  } as const

  it('이름은 확인을 마친 것으로, 메일은 인증된 것으로, 이전 파일은 주소의 이름으로 채움', () => {
    expect(toRejectedRegisterValues(REJECTED)).toEqual({
      name: 'UXUX',
      checkedName: 'UXUX',
      type: 'CLUB',
      scope: 'UNION',
      email: 'uxux@gmail.com',
      emailCode: '',
      verifiedEmail: 'uxux@gmail.com',
      proofLink: 'https://instagram.com/uxux',
      proofFile: {
        id: REJECTED.proofFileUrl,
        status: 'saved',
        name: 'UXUX 등록증.pdf',
        fileKey: 'org_proof/UXUX 등록증.pdf',
      },
    })
  })

  it('메일·링크·파일이 없으면 비워 두고, 이름을 읽지 못하는 주소는 고정 문구', () => {
    const values = toRejectedRegisterValues({
      ...REJECTED,
      email: null,
      proofLink: null,
      proofFileUrl: 'https://files.test/',
    })
    expect(values).toMatchObject({ email: '', verifiedEmail: null, proofLink: '' })
    expect(values.proofFile).toMatchObject({ status: 'saved', name: '이전에 올린 파일' })
    expect(toRejectedRegisterValues({ ...REJECTED, proofFileUrl: null }).proofFile).toBe(null)
  })
})
