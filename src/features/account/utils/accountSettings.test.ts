import { describe, expect, it } from 'vitest'
import type { MyAccountFieldsFragment } from '@/gql/graphql'
import { toAccountSettings } from './accountSettings'

const ACCOUNT: MyAccountFieldsFragment = {
  id: 'user-1',
  phone: '01012345678',
  name: '김모집',
  profileImageUrl: null,
  school: { name: '모집대학교' },
  schoolEmail: 'mozip@mozip.ac.kr',
  memberships: [
    {
      id: 'member-1',
      role: 'REPRESENTATIVE',
      organization: { id: 'org-1', name: '모집 동아리', logoUrl: 'https://example.com/logo.png' },
      team: { name: '기획팀' },
    },
    {
      id: 'member-2',
      role: 'OPERATOR',
      organization: { id: 'org-2', name: '모집 학회', logoUrl: null },
      team: null,
    },
  ],
  notificationSettings: {
    notifyResult: true,
    notifyScrap: false,
    notifyOperator: true,
    marketingAgreed: false,
  },
}

describe('toAccountSettings', () => {
  it('이름과 가운데를 가린 전화번호를 프로필로 사용', () => {
    expect(toAccountSettings(ACCOUNT).profile).toEqual({
      name: '김모집',
      maskedPhone: '010-****-5678',
      profileImageUrl: null,
    })
  })

  it('소속 단체는 역할 라벨로 바꾸고 팀이 없으면 빈칸', () => {
    expect(toAccountSettings(ACCOUNT).organizations).toEqual([
      {
        id: 'org-1',
        name: '모집 동아리',
        logoUrl: 'https://example.com/logo.png',
        roleLabel: '대표자',
        teamName: '기획팀',
      },
      { id: 'org-2', name: '모집 학회', logoUrl: null, roleLabel: '운영진', teamName: '' },
    ])
  })

  it('소속 단체가 없으면 빈 목록', () => {
    expect(toAccountSettings({ ...ACCOUNT, memberships: [] }).organizations).toEqual([])
  })

  it('인증 학교 이름과 인증 메일 사용', () => {
    expect(toAccountSettings(ACCOUNT).schoolVerification).toEqual({
      schoolName: '모집대학교',
      email: 'mozip@mozip.ac.kr',
    })
  })

  it('인증 값이 비어 오면 학교 이름 빈칸, 이메일 null', () => {
    const account: MyAccountFieldsFragment = { ...ACCOUNT, school: null, schoolEmail: null }

    expect(toAccountSettings(account).schoolVerification).toEqual({ schoolName: '', email: null })
  })
})
