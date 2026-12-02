import { describe, expect, it } from 'vitest'
import type { MyOrganizationReviewsQuery } from '@/gql/graphql'
import {
  findPendingOrganization,
  findRejectedOrganization,
  getNoPendingOrganizationPath,
  toReviewSummaryRows,
} from './organizationReview'

type Membership = MyOrganizationReviewsQuery['me']['memberships'][number]

const CAMPUS_ORGANIZATION = {
  id: 'org-1',
  name: 'UXUX',
  type: 'CLUB',
  scope: 'CAMPUS',
  email: null,
  reviewStatus: 'PENDING',
  rejectReason: null,
  proofLink: null,
  proofFileUrl: null,
  proofFileKey: null,
  createdAt: '2026-12-01T09:00:00Z',
  school: { name: '모집대학교' },
} satisfies Membership['organization']

function createMembership(
  overrides: Partial<Membership['organization']>,
  role: Membership['role'],
) {
  return { role, organization: { ...CAMPUS_ORGANIZATION, ...overrides } } satisfies Membership
}

describe('findPendingOrganization', () => {
  it('내가 대표자이고 심사 중인 단체만 찾음', () => {
    expect(
      findPendingOrganization([
        createMembership({ id: 'approved', reviewStatus: 'APPROVED' }, 'REPRESENTATIVE'),
        createMembership({ id: 'operator' }, 'OPERATOR'),
        createMembership({ id: 'pending' }, 'REPRESENTATIVE'),
      ])?.id,
    ).toBe('pending')
  })

  it('심사 중인 단체가 여러 개면 가장 최근에 만든 단체', () => {
    expect(
      findPendingOrganization([
        createMembership({ id: 'old', createdAt: '2026-12-01T09:00:00Z' }, 'REPRESENTATIVE'),
        createMembership({ id: 'latest', createdAt: '2026-12-02T09:00:00Z' }, 'REPRESENTATIVE'),
        createMembership({ id: 'middle', createdAt: '2026-12-01T18:00:00Z' }, 'REPRESENTATIVE'),
      ])?.id,
    ).toBe('latest')
  })

  it('없으면 null', () => {
    expect(findPendingOrganization([])).toBe(null)
    expect(
      findPendingOrganization([createMembership({ reviewStatus: 'REJECTED' }, 'REPRESENTATIVE')]),
    ).toBe(null)
  })
})

describe('findRejectedOrganization', () => {
  it('내가 대표자인 반려 단체 중 가장 최근에 만든 단체, 없으면 null', () => {
    expect(
      findRejectedOrganization([
        createMembership({ id: 'pending' }, 'REPRESENTATIVE'),
        createMembership({ id: 'operator', reviewStatus: 'REJECTED' }, 'OPERATOR'),
        createMembership(
          { id: 'old', reviewStatus: 'REJECTED', createdAt: '2026-12-01T09:00:00Z' },
          'REPRESENTATIVE',
        ),
        createMembership(
          { id: 'latest', reviewStatus: 'REJECTED', createdAt: '2026-12-02T09:00:00Z' },
          'REPRESENTATIVE',
        ),
      ])?.id,
    ).toBe('latest')
    expect(findRejectedOrganization([createMembership({}, 'REPRESENTATIVE')])).toBe(null)
  })
})

describe('getNoPendingOrganizationPath', () => {
  it('승인된 단체가 있으면 운영진 화면, 없으면 운영진 시작', () => {
    expect(
      getNoPendingOrganizationPath([
        createMembership({ reviewStatus: 'APPROVED' }, 'REPRESENTATIVE'),
      ]),
    ).toBe('/manage')
    expect(getNoPendingOrganizationPath([])).toBe('/organizations/start')
    expect(
      getNoPendingOrganizationPath([
        createMembership({ reviewStatus: 'REJECTED' }, 'REPRESENTATIVE'),
      ]),
    ).toBe('/organizations/start')
  })
})

describe('toReviewSummaryRows', () => {
  it('반려면 상태를 반려로 바꾸고 사유 줄을 더하며, 사유가 없으면 사유 줄을 뺌', () => {
    const rejected = { ...CAMPUS_ORGANIZATION, reviewStatus: 'REJECTED' as const }
    expect(toReviewSummaryRows({ ...rejected, rejectReason: '증빙 부족' }).slice(-2)).toEqual([
      { label: '상태', value: '반려', tone: 'critical' },
      { label: '사유', value: '증빙 부족' },
    ])
    expect(toReviewSummaryRows(rejected).at(-1)).toEqual({
      label: '상태',
      value: '반려',
      tone: 'critical',
    })
  })

  it('교내는 학교 줄을 보여 주고, 메일이 없으면 메일 줄을 뺌', () => {
    expect(toReviewSummaryRows(CAMPUS_ORGANIZATION)).toEqual([
      { label: '단체', value: 'UXUX · 동아리 · 교내' },
      { label: '학교', value: '모집대학교' },
      { label: '상태', value: '관리자 심사 중', tone: 'positive' },
    ])
  })

  it('연합은 학교 줄을 빼고, 메일이 있으면 인증 완료로 보여 줌', () => {
    expect(
      toReviewSummaryRows({
        ...CAMPUS_ORGANIZATION,
        type: 'ACADEMIC',
        scope: 'UNION',
        school: null,
        email: 'uxux@gmail.com',
      }),
    ).toEqual([
      { label: '단체', value: 'UXUX · 학회 · 연합' },
      { label: '단체 메일', value: 'uxux@gmail.com (인증 완료)' },
      { label: '상태', value: '관리자 심사 중', tone: 'positive' },
    ])
  })
})
