import { describe, expect, it } from 'vitest'
import { resolveCurrentOrganizationId, toUniqueOrganizations } from './currentOrganization'

function createMembership(organizationId: string) {
  return {
    role: 'OPERATOR' as const,
    organization: { id: organizationId, name: `단체 ${organizationId}`, logoUrl: null },
  }
}

const memberships = [createMembership('1'), createMembership('2')]

describe('resolveCurrentOrganizationId', () => {
  it('저장한 단체가 소속에 있으면 저장한 단체', () => {
    expect(resolveCurrentOrganizationId('2', memberships)).toBe('2')
  })

  it('저장한 단체가 없으면 첫 번째 소속 단체', () => {
    expect(resolveCurrentOrganizationId(undefined, memberships)).toBe('1')
  })

  it('저장한 단체가 소속에 없으면 첫 번째 소속 단체', () => {
    expect(resolveCurrentOrganizationId('9', memberships)).toBe('1')
  })

  it('소속 단체가 없으면 null', () => {
    expect(resolveCurrentOrganizationId('1', [])).toBeNull()
  })
})

describe('toUniqueOrganizations', () => {
  it('같은 단체가 여러 번 와도 한 번만, 처음 나온 순서 유지', () => {
    expect(
      toUniqueOrganizations([createMembership('2'), createMembership('1'), createMembership('2')]),
    ).toEqual([
      { id: '2', name: '단체 2', logoUrl: null },
      { id: '1', name: '단체 1', logoUrl: null },
    ])
  })
})
