import { describe, expect, it } from 'vitest'
import {
  getAdjacentPagesToLoad,
  getApplicantListPosition,
  isSameListPosition,
  type ApplicantListPage,
} from './applicantListPosition'

const PAGE_2: ApplicantListPage = {
  applicantIds: ['a', 'b', 'c'],
  page: 2,
  pageSize: 3,
  totalCount: 8,
  totalPages: 3,
}

describe('getApplicantListPosition', () => {
  it('같은 페이지 앞뒤 지원자와 전체 순서', () => {
    expect(getApplicantListPosition('b', PAGE_2)).toEqual({
      order: 5,
      totalCount: 8,
      previous: { applicantId: 'a', page: 2 },
      next: { applicantId: 'c', page: 2 },
    })
  })

  it('페이지 처음·끝이면 앞뒤 페이지 지원자로 이동', () => {
    const edges = { previousPageLastId: 'z', nextPageFirstId: 'd' }

    expect(getApplicantListPosition('a', PAGE_2, edges)?.previous).toEqual({
      applicantId: 'z',
      page: 1,
    })
    expect(getApplicantListPosition('c', PAGE_2, edges)?.next).toEqual({
      applicantId: 'd',
      page: 3,
    })
  })

  it('앞뒤 페이지가 없으면 이전·다음 없음', () => {
    const onlyPage = { ...PAGE_2, page: 1, totalCount: 3, totalPages: 1 }
    const position = getApplicantListPosition('a', onlyPage)

    expect(position?.previous).toBeNull()
    expect(getApplicantListPosition('c', onlyPage)?.next).toBeNull()
  })

  it('목록에 없는 지원자는 null', () => {
    expect(getApplicantListPosition('x', PAGE_2)).toBeNull()
  })
})

describe('getAdjacentPagesToLoad', () => {
  it('페이지 처음이면 앞 페이지, 끝이면 다음 페이지', () => {
    expect(getAdjacentPagesToLoad('a', PAGE_2)).toEqual({ previousPage: 1, nextPage: null })
    expect(getAdjacentPagesToLoad('c', PAGE_2)).toEqual({ previousPage: null, nextPage: 3 })
    expect(getAdjacentPagesToLoad('b', PAGE_2)).toEqual({ previousPage: null, nextPage: null })
  })

  it('첫·마지막 페이지 밖이나 목록에 없으면 조회 안 함', () => {
    const firstPage = { ...PAGE_2, page: 1 }
    const lastPage = { ...PAGE_2, page: 3 }

    expect(getAdjacentPagesToLoad('a', firstPage).previousPage).toBeNull()
    expect(getAdjacentPagesToLoad('c', lastPage).nextPage).toBeNull()
    expect(getAdjacentPagesToLoad('x', PAGE_2)).toEqual({ previousPage: null, nextPage: null })
  })
})

describe('isSameListPosition', () => {
  it('순서·인원·앞뒤 지원자가 모두 같을 때만 같음', () => {
    const position = getApplicantListPosition('b', PAGE_2)
    const moved = getApplicantListPosition('b', { ...PAGE_2, applicantIds: ['b', 'c'] })
    if (!position || !moved) {
      throw new Error('목록에 있는 지원자')
    }

    expect(isSameListPosition(position, { ...position })).toBe(true)
    expect(isSameListPosition(position, moved)).toBe(false)
  })
})
