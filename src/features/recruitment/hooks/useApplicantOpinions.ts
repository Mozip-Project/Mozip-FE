import { useState } from 'react'
import {
  useApplicantOpinionsQuery,
  useDocEvaluationSummaryQuery,
  useOpinionEvaluatorsQuery,
  usePostingQuestionsQuery,
  useRecruitmentPostingQuery,
} from '@/features/recruitment/api/organizer/queries'
import { APPLICATION_NOT_FOUND_CODE } from '@/features/recruitment/types'
import {
  DOCUMENT_RESULT_PAGE_SIZE,
  type ApplicantOpinions,
  type DocumentResult,
  type DocumentResultQuery,
  type EvaluatorOpinion,
} from '@/features/recruitment/types/documentResult'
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
import type { DocResult } from '@/gql/graphql'
import { ApiError } from '@/lib/apiError'
import {
  DOC_RESULT,
  toDocEvaluationSummaryVariables,
  useDocResultChanges,
} from './useDocumentResults'

// 취합 목록에 없을 때만, 평가를 마친 운영진 평균의 평균
function getEvaluatorsAverage(evaluators: readonly EvaluatorOpinion[]) {
  const averages = evaluators.flatMap(({ evaluation }) => evaluation?.averageScore ?? [])
  if (averages.length === 0) {
    return null
  }
  return Math.round((averages.reduce((sum, value) => sum + value, 0) / averages.length) * 10) / 10
}

type KeptPosition = { applicantId: string; position: ApplicantListPosition }

type ChosenResult = { applicantId: string; result: DocResult }

function hasApplicant(rows: readonly { application: { id: string } }[], applicantId: string) {
  return rows.some(({ application }) => application.id === applicantId)
}

// 조회하지 않는 쪽도 같은 키의 캐시가 읽히고, 조회 중에는 다른 페이지 결과가 임시로 보여 둘 다 제외
function getLoadedPage<T>(
  page: number | null,
  result: { data: T | undefined; isPlaceholderData: boolean },
) {
  return page === null || result.isPlaceholderData ? undefined : result.data
}

// 운영진 평가와 취합에서 보던 목록(순위·순서·이전·다음)을 함께 조회, 최종 결과 저장
function useApplicantOpinions(
  postingId: string,
  applicantId: string,
  summaryQuery: DocumentResultQuery,
) {
  const postingQuery = useRecruitmentPostingQuery(postingId)
  const opinionsQuery = useApplicantOpinionsQuery(postingId, applicantId)
  const questionsQuery = usePostingQuestionsQuery(postingId)
  const evaluatorsQuery = useOpinionEvaluatorsQuery(
    opinionsQuery.data?.application.posting.organization.id,
  )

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
  const urlList = listResult.isPlaceholderData ? undefined : listResult.data
  // 앞에서 결과를 바꿔 지원자가 빠지면 뒤 지원자가 앞 페이지로 당겨져 바로 앞 페이지도 확인
  const shouldCheckPreviousList =
    urlList !== undefined && urlList.page > 1 && !hasApplicant(urlList.rows, applicantId)
  const previousListResult = useDocEvaluationSummaryQuery(
    toDocEvaluationSummaryVariables(postingId, {
      ...listQuery,
      page: urlList ? urlList.page - 1 : 1,
    }),
    { enabled: shouldCheckPreviousList },
  )
  const previousList =
    shouldCheckPreviousList && !previousListResult.isPlaceholderData
      ? previousListResult.data
      : undefined
  const isCheckingPreviousList =
    shouldCheckPreviousList && !previousList && !previousListResult.isError
  const list = previousList && hasApplicant(previousList.rows, applicantId) ? previousList : urlList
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

  const previousPageRows = getLoadedPage(previousPage, previousPageResult)?.rows
  const nextPageRows = getLoadedPage(nextPage, nextPageResult)?.rows
  const latestPosition =
    listPage &&
    getApplicantListPosition(applicantId, listPage, {
      previousPageLastId: previousPageRows?.at(-1)?.application.id,
      nextPageFirstId: nextPageRows?.[0]?.application.id,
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
  // 결과를 바꿔 보던 탭에서 빠지면 목록 행이 없어 이 화면에서 마지막으로 고른 값 표시
  const [chosen, setChosen] = useState<ChosenResult | null>(null)
  const opinions = opinionsQuery.data
  const application = opinions?.application
  const row = list?.rows.find(({ application: { id } }) => id === applicantId)
  // application.docResult는 발표 전까지 PENDING으로 가려져 취합 목록 행의 결과 사용
  const savedResult: DocResult =
    row?.docResult ?? (chosen?.applicantId === applicantId ? chosen.result : 'PENDING')

  function changeResult(result: DocumentResult) {
    if (!application) {
      return
    }
    resultChanges.changeResult({ ...application, docResult: savedResult }, result)
    setChosen({ applicantId, result: DOC_RESULT[result] })
  }

  const isNotFound =
    opinionsQuery.error instanceof ApiError &&
    opinionsQuery.error.code === APPLICATION_NOT_FOUND_CODE
  const isError =
    postingQuery.isError ||
    opinionsQuery.isError ||
    questionsQuery.isError ||
    evaluatorsQuery.isError ||
    listResult.isError

  // 확정 여부를 모른 채 결과 선택을 보여 주지 않도록 공고도 기다림
  const posting = postingQuery.data
  const postingQuestions = questionsQuery.data
  const members = evaluatorsQuery.data
  // 결과를 바꿔 빠진 지원자는 유지한 위치가 있어 앞 페이지를 기다리지 않음
  const isWaitingPreviousList = isCheckingPreviousList && !isKeptForApplicant
  if (
    !posting ||
    !opinions ||
    !application ||
    !postingQuestions ||
    !members ||
    !list ||
    !listPage ||
    isWaitingPreviousList
  ) {
    return { data: undefined, isError, isNotFound, changeResult }
  }

  const questions = toOpinionQuestions(opinions, postingQuestions)
  const evaluators = toEvaluatorOpinions(opinions, members, questions)

  const data: ApplicantOpinions = {
    applicantId,
    name: application.user.name,
    photoUrl: application.profileImageUrl,
    positionName: application.position?.name ?? null,
    rank: row?.rank ?? null,
    applicantCount: list.summary.totalCount,
    totalCount: position?.totalCount ?? listTotalCount,
    // 취합 표와 같은 값, 목록에 없을 때만 평가로 계산
    averageScore: row ? row.averageScore : getEvaluatorsAverage(evaluators),
    // 저장 전·저장 중에는 고른 값
    result: toDocumentResult(resultChanges.pendingResults.get(applicantId)?.result ?? savedResult),
    questions,
    evaluators,
    order: position?.order ?? null,
    previousApplicant: position?.previous ?? null,
    nextApplicant: position?.next ?? null,
  }

  return { data, isError, isNotFound, changeResult }
}

export { useApplicantOpinions }
