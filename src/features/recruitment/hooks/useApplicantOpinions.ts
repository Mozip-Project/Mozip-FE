import { useState } from 'react'
import {
  useApplicantOpinionsQuery,
  useDocEvaluationSummaryQuery,
  useOpinionEvaluatorsQuery,
  usePostingQuestionsQuery,
  useRecruitmentPostingQuery,
} from '@/features/recruitment/api/organizer/queries'
import {
  APPLICATION_NOT_FOUND_CODE,
  DOCUMENT_RESULT_PAGE_SIZE,
  type ApplicantOpinions,
  type DocumentResult,
  type DocumentResultQuery,
  type EvaluatorOpinion,
} from '@/features/recruitment/types'
import {
  getAdjacentPagesToLoad,
  getApplicantListPosition,
  isSameListPosition,
  type ApplicantListPosition,
} from '@/features/recruitment/utils/applicantListPosition'
import {
  toDocumentResult,
  toEvaluatorOpinions,
  toOpinionQuestions,
} from '@/features/recruitment/utils/applicantOpinionsResponse'
import { ApiError } from '@/lib/apiError'
import { toDocEvaluationSummaryVariables, useDocResultChanges } from './useDocumentResults'

// 취합 목록에 없을 때만, 평가를 마친 운영진 평균의 평균
function getEvaluatorsAverage(evaluators: readonly EvaluatorOpinion[]) {
  const averages = evaluators.flatMap(({ evaluation }) => evaluation?.averageScore ?? [])
  if (averages.length === 0) {
    return null
  }
  return Math.round((averages.reduce((sum, value) => sum + value, 0) / averages.length) * 10) / 10
}

type KeptPosition = { applicantId: string; position: ApplicantListPosition }

// 운영진 평가와 취합에서 보던 목록(순위·순서·이전·다음)을 함께 조회, 최종 결과 저장
function useApplicantOpinions(
  postingId: string,
  applicantId: string,
  summaryQuery: DocumentResultQuery,
) {
  const postingQuery = useRecruitmentPostingQuery(postingId)
  const opinionsQuery = useApplicantOpinionsQuery(postingId, applicantId)
  const questionsQuery = usePostingQuestionsQuery(postingId)
  const evaluatorsQuery = useOpinionEvaluatorsQuery(opinionsQuery.data?.posting.organization.id)

  // 취합 화면과 같이 확정 후 보류 탭 주소는 전체 탭으로 조회
  const isConfirmed = Boolean(postingQuery.data?.docResultConfirmedAt)
  const listQuery: DocumentResultQuery =
    isConfirmed && summaryQuery.status === 'hold'
      ? { ...summaryQuery, status: 'all' }
      : summaryQuery
  const listResult = useDocEvaluationSummaryQuery(
    toDocEvaluationSummaryVariables(postingId, listQuery),
  )
  // 다른 조건의 이전 결과가 잠깐 보이는 동안에는 위치를 계산하지 않음
  const list = listResult.isPlaceholderData ? undefined : listResult.data
  // 탭별 수는 탭 조건만 뺀 수라 지금 탭의 수가 목록 전체 수
  const listTotalCount = list?.tabCounts[listQuery.status] ?? 0
  const listPage = list && {
    applicantIds: list.rows.map(({ application }) => application.id),
    page: list.page,
    pageSize: DOCUMENT_RESULT_PAGE_SIZE,
    totalCount: listTotalCount,
    totalPages: list.totalPages,
  }
  const { previousPage, nextPage } = listPage
    ? getAdjacentPagesToLoad(applicantId, listPage)
    : { previousPage: null, nextPage: null }
  const previousPageResult = useDocEvaluationSummaryQuery(
    toDocEvaluationSummaryVariables(postingId, { ...listQuery, page: previousPage ?? 1 }),
    { enabled: previousPage !== null },
  )
  const nextPageResult = useDocEvaluationSummaryQuery(
    toDocEvaluationSummaryVariables(postingId, { ...listQuery, page: nextPage ?? 1 }),
    { enabled: nextPage !== null },
  )

  // 조회하지 않는 쪽도 같은 키의 캐시가 읽힐 수 있어 필요한 페이지일 때만 사용
  const latestPosition =
    listPage &&
    getApplicantListPosition(applicantId, listPage, {
      previousPageLastId:
        previousPage === null ? null : previousPageResult.data?.rows.at(-1)?.application.id,
      nextPageFirstId: nextPage === null ? null : nextPageResult.data?.rows[0]?.application.id,
    })
  // 결과를 바꿔 보던 탭에서 빠져도 들어올 때의 순서·이전·다음 유지
  const [kept, setKept] = useState<KeptPosition | null>(null)
  const isKeptForApplicant = kept?.applicantId === applicantId
  if (
    latestPosition &&
    !(isKeptForApplicant && isSameListPosition(kept.position, latestPosition))
  ) {
    setKept({ applicantId, position: latestPosition })
  }
  const position = latestPosition ?? (isKeptForApplicant ? kept.position : null)

  const resultChanges = useDocResultChanges(postingId)
  const application = opinionsQuery.data
  function changeResult(result: DocumentResult) {
    if (application) {
      resultChanges.changeResult(application, result)
    }
  }

  const isNotFound =
    opinionsQuery.error instanceof ApiError &&
    opinionsQuery.error.code === APPLICATION_NOT_FOUND_CODE
  const isError =
    opinionsQuery.isError || questionsQuery.isError || evaluatorsQuery.isError || listResult.isError

  const postingQuestions = questionsQuery.data
  const members = evaluatorsQuery.data
  if (!application || !postingQuestions || !members || !list || !listPage) {
    return { data: undefined, isError, isNotFound, changeResult }
  }

  const row = list.rows.find(({ application: { id } }) => id === applicantId)
  const questions = toOpinionQuestions(application, postingQuestions)
  const evaluators = toEvaluatorOpinions(application, members, questions)

  const data: ApplicantOpinions = {
    applicantId,
    name: application.user.name,
    positionName: application.position?.name ?? null,
    rank: row?.rank ?? null,
    applicantCount: list.summary.totalCount,
    totalCount: position?.totalCount ?? listTotalCount,
    // 취합 표와 같은 값, 목록에 없을 때만 평가로 계산
    averageScore: row ? row.averageScore : getEvaluatorsAverage(evaluators),
    // 저장 전·저장 중에는 고른 값
    result: toDocumentResult(
      resultChanges.pendingResults.get(applicantId)?.result ?? application.docResult,
    ),
    questions,
    evaluators,
    order: position?.order ?? null,
    previousApplicant: position?.previous ?? null,
    nextApplicant: position?.next ?? null,
  }

  return { data, isError, isNotFound, changeResult }
}

export { useApplicantOpinions }
