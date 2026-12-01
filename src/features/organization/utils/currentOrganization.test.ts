import { describe, expect, it } from 'vitest'
import type { MeQuery, ReviewStatus } from '@/gql/graphql'
import {
  getNoApprovedOrganizationPath,
  resolveCurrentOrganizationId,
  toUniqueOrganizations,
} from './currentOrganization'

type Membership = MeQuery['me']['memberships'][number]

function createMembership(organizationId: string, reviewStatus: ReviewStatus = 'APPROVED') {
  return {
    role: 'OPERATOR',
    organization: {
      id: organizationId,
      name: `단체 ${organizationId}`,
      logoUrl: null,
      reviewStatus,
    },
  } satisfies Membership
}

const memberships = [createMembership('1'), createMembership('2')]

describe('resolveCurrentOrganizationId', () => {
  it('저장한 단체가 소속에 있으면 저장한 단체', () => {
    expect(resolveCurrentOrganizationId('2', { memberships })).toBe('2')
  })

  it('저장한 단체가 없거나 소속에 없으면 첫 번째 소속 단체', () => {
    expect(resolveCurrentOrganizationId(undefined, { memberships })).toBe('1')
    expect(resolveCurrentOrganizationId('9', { memberships })).toBe('1')
  })

  it('소속 단체가 없으면 null', () => {
    expect(resolveCurrentOrganizationId('1', { memberships: [] })).toBeNull()
  })

  it('심사 중·반려 단체는 저장해 두었어도 고르지 않음', () => {
    const mixed = [
      createMembership('1', 'PENDING'),
      createMembership('2'),
      createMembership('3', 'REJECTED'),
    ]
    expect(resolveCurrentOrganizationId('1', { memberships: mixed })).toBe('2')
    expect(resolveCurrentOrganizationId('3', { memberships: mixed })).toBe('2')
    expect(
      resolveCurrentOrganizationId(undefined, { memberships: [createMembership('1', 'PENDING')] }),
    ).toBeNull()
  })
})

describe('toUniqueOrganizations', () => {
  it('같은 단체가 여러 번 와도 한 번만, 처음 나온 순서 유지', () => {
    expect(
      toUniqueOrganizations([createMembership('2'), createMembership('1'), createMembership('2')]),
    ).toEqual([
      { id: '2', name: '단체 2', logoUrl: null, reviewStatus: 'APPROVED' },
      { id: '1', name: '단체 1', logoUrl: null, reviewStatus: 'APPROVED' },
    ])
  })

  it('단체 선택 목록에 심사 중·반려 단체를 넣지 않음', () => {
    expect(
      toUniqueOrganizations([
        createMembership('1', 'PENDING'),
        createMembership('2'),
        createMembership('3', 'REJECTED'),
      ]).map(({ id }) => id),
    ).toEqual(['2'])
  })
})

describe('getNoApprovedOrganizationPath', () => {
  it('심사 중 단체가 있으면 심사 대기 화면', () => {
    expect(getNoApprovedOrganizationPath([createMembership('1', 'PENDING')])).toBe(
      '/organizations/pending',
    )
  })

  it('소속 단체가 없거나 반려 단체만 있으면 운영진 시작 화면', () => {
    expect(getNoApprovedOrganizationPath([])).toBe('/organizations/start')
    expect(getNoApprovedOrganizationPath([createMembership('1', 'REJECTED')])).toBe(
      '/organizations/start',
    )
  })
})
