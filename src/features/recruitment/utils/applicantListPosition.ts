import type { AdjacentApplicant } from '@/features/recruitment/types/documentResult'

type ApplicantListPage = {
  applicantIds: readonly string[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

type AdjacentPageEdges = {
  // 앞 페이지 마지막 지원자, 다음 페이지 첫 지원자
  previousPageLastId?: string | null
  nextPageFirstId?: string | null
}

// 지원자가 페이지 처음·끝이면 이전·다음을 알려고 더 조회할 앞뒤 페이지
function getAdjacentPagesToLoad(applicantId: string, list: ApplicantListPage) {
  const index = list.applicantIds.indexOf(applicantId)
  if (index === -1) {
    return { previousPage: null, nextPage: null }
  }

  const isFirstOnPage = index === 0
  const isLastOnPage = index === list.applicantIds.length - 1
  return {
    previousPage: isFirstOnPage && list.page > 1 ? list.page - 1 : null,
    nextPage: isLastOnPage && list.page < list.totalPages ? list.page + 1 : null,
  }
}

function toAdjacent(applicantId: string | null | undefined, page: number) {
  return applicantId ? ({ applicantId, page } satisfies AdjacentApplicant) : null
}

// 목록에 없으면 null, 순서는 1부터
function getApplicantListPosition(
  applicantId: string,
  list: ApplicantListPage,
  { previousPageLastId = null, nextPageFirstId = null }: AdjacentPageEdges = {},
) {
  const { applicantIds, page, pageSize, totalCount } = list
  const index = applicantIds.indexOf(applicantId)
  if (index === -1) {
    return null
  }

  const previousOnPage = applicantIds[index - 1]
  const nextOnPage = applicantIds[index + 1]
  const previous = toAdjacent(previousOnPage, page) ?? toAdjacent(previousPageLastId, page - 1)
  const next = toAdjacent(nextOnPage, page) ?? toAdjacent(nextPageFirstId, page + 1)

  return {
    order: (page - 1) * pageSize + index + 1,
    totalCount,
    previous,
    next,
  }
}

type ApplicantListPosition = NonNullable<ReturnType<typeof getApplicantListPosition>>

function isSameAdjacent(a: AdjacentApplicant | null, b: AdjacentApplicant | null) {
  return a?.applicantId === b?.applicantId && a?.page === b?.page
}

function isSameListPosition(a: ApplicantListPosition, b: ApplicantListPosition) {
  return (
    a.order === b.order &&
    a.totalCount === b.totalCount &&
    isSameAdjacent(a.previous, b.previous) &&
    isSameAdjacent(a.next, b.next)
  )
}

export { getAdjacentPagesToLoad, getApplicantListPosition, isSameListPosition }
export type { ApplicantListPage, ApplicantListPosition }
