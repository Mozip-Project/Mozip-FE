import {
  POSTING_ACTIVITY_FIELDS,
  POSTING_ACTIVITY_TYPES,
  POSTING_SCOPES,
  POSTING_SORTS,
  type PostingFilterValues,
  type PostingListQuery,
  type PostingSort,
} from '@/features/posting/types'
import { isOneOf } from '@/utils/isOneOf'
import {
  getHrefWithSearchParams,
  getPageParam,
  getParamValues,
  type SearchParamsSource,
} from '@/utils/searchParams'
import type { Route } from 'next'

const DEFAULT_POSTING_SORT: PostingSort = 'latest'

function pickAllowedValues<TValue extends string>(
  allowedValues: readonly TValue[],
  values: readonly string[],
) {
  return allowedValues.filter((value) => values.includes(value))
}

// 모두 고르면 고르지 않은 것과 같은 결과
function isAllFilterSelected<TValue extends string>(
  values: readonly TValue[],
  allValues: readonly TValue[],
) {
  return allValues.every((value) => values.includes(value))
}

// 칩, 적용 개수가 쓰는 실제 적용 필터, 모두 고른 그룹은 빈 배열로 처리
function getAppliedFilterValues({
  scopes,
  activityTypes,
  activityFields,
}: PostingFilterValues): PostingFilterValues {
  return {
    scopes: isAllFilterSelected(scopes, POSTING_SCOPES) ? [] : scopes,
    activityTypes: isAllFilterSelected(activityTypes, POSTING_ACTIVITY_TYPES) ? [] : activityTypes,
    activityFields: isAllFilterSelected(activityFields, POSTING_ACTIVITY_FIELDS)
      ? []
      : activityFields,
  }
}

function parsePostingListQuery(searchParams: SearchParamsSource): PostingListQuery {
  const [keyword = ''] = getParamValues(searchParams, 'q')
  const [sort] = getParamValues(searchParams, 'sort')

  return {
    scopes: pickAllowedValues(POSTING_SCOPES, getParamValues(searchParams, 'scope')),
    activityTypes: pickAllowedValues(POSTING_ACTIVITY_TYPES, getParamValues(searchParams, 'type')),
    activityFields: pickAllowedValues(
      POSTING_ACTIVITY_FIELDS,
      getParamValues(searchParams, 'field'),
    ),
    keyword,
    sort: isOneOf(POSTING_SORTS, sort) ? sort : DEFAULT_POSTING_SORT,
    page: getPageParam(searchParams),
  }
}

function getPostingListHref(pathname: string, query: PostingListQuery): Route {
  const searchParams = new URLSearchParams()

  query.scopes.forEach((scope) => searchParams.append('scope', scope))
  query.activityTypes.forEach((type) => searchParams.append('type', type))
  query.activityFields.forEach((field) => searchParams.append('field', field))

  if (query.keyword !== '') {
    searchParams.set('q', query.keyword)
  }
  if (query.sort !== DEFAULT_POSTING_SORT) {
    searchParams.set('sort', query.sort)
  }
  if (query.page > 1) {
    searchParams.set('page', String(query.page))
  }

  return getHrefWithSearchParams(pathname, searchParams)
}

export { getAppliedFilterValues, getPostingListHref, isAllFilterSelected, parsePostingListQuery }
