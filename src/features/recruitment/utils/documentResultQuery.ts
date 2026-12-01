import { getApplicantOpinionsPath, getDocumentResultPath } from '@/features/recruitment/routes'
import {
  DOCUMENT_RESULT_SORTS,
  DOCUMENT_RESULT_STATUSES,
  type DocumentResultQuery,
  type DocumentResultSort,
  type DocumentResultStatus,
} from '@/features/recruitment/types/documentResult'
import type { SearchParamsSource } from '@/utils/searchParams'
import {
  getBoardHref,
  parseBoardQuery,
  parsePositionIds,
  type BoardQueryConfig,
} from './boardQuery'

const DOCUMENT_RESULT_QUERY_CONFIG = {
  statuses: DOCUMENT_RESULT_STATUSES,
  sorts: DOCUMENT_RESULT_SORTS,
  defaultStatus: 'all',
  defaultSort: 'rankDesc',
  isPositionFiltered: (positions) => positions.length > 0,
} satisfies BoardQueryConfig<DocumentResultStatus, DocumentResultSort, string>

function parseDocumentResultQuery(searchParams: SearchParamsSource): DocumentResultQuery {
  return {
    ...parseBoardQuery(searchParams, DOCUMENT_RESULT_QUERY_CONFIG),
    positions: parsePositionIds(searchParams),
  }
}

function getDocumentResultHref(postingId: string, query: DocumentResultQuery) {
  return getBoardHref(getDocumentResultPath(postingId), query, DOCUMENT_RESULT_QUERY_CONFIG)
}

// 취합에서 보던 탭·포지션·검색·정렬·페이지를 그대로 실어 순위·이전·다음을 같은 목록 기준으로
function getApplicantOpinionsHref(
  postingId: string,
  applicantId: string,
  query: DocumentResultQuery,
) {
  return getBoardHref(
    getApplicantOpinionsPath(postingId, applicantId),
    query,
    DOCUMENT_RESULT_QUERY_CONFIG,
  )
}

export { getApplicantOpinionsHref, getDocumentResultHref, parseDocumentResultQuery }
