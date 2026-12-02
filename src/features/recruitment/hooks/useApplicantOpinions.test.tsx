import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { ORGANIZATION_POSTING_ID } from '@/features/posting/mocks/organizationPostingSamples'
import { applicantOpinionsHandlers } from '@/features/recruitment/mocks/applicantOpinionsHandlers'
import { documentResultHandlers } from '@/features/recruitment/mocks/documentResultHandlers'
import { documentEvaluationHandlers } from '@/features/recruitment/mocks/documentReviewHandlers'
import { recruitmentPostingHandlers } from '@/features/recruitment/mocks/recruitmentPostingHandlers'
import { DOCUMENT_RESULT_PAGE_SIZE } from '@/features/recruitment/types/documentResult'
import { toDocumentResult } from '@/features/recruitment/utils/applicantOpinionsResponse'
import { parseDocumentResultQuery } from '@/features/recruitment/utils/documentResultQuery'
import { DocEvaluationSummaryDocument, type DocResultTab } from '@/gql/graphql'
import { requestGraphQL } from '@/lib/graphqlClient'
import { graphqlApi } from '@/mocks/graphqlApi'
import { server } from '@/mocks/server'
import { ToastProvider } from '@/providers/toastProvider'
import { useApplicantOpinions } from './useApplicantOpinions'
import type { PropsWithChildren } from 'react'

// 서류 평가 중인 공고, 기본 조건 첫 페이지
const POSTING_ID = ORGANIZATION_POSTING_ID.docReview
const DEFAULT_QUERY = parseDocumentResultQuery({})
const HOLD_QUERY = parseDocumentResultQuery({ status: 'hold' })
// 저장 대기(500ms) + 재조회
const SAVE_TIMEOUT_MS = 3000

beforeAll(() => {
  vi.stubEnv('NEXT_PUBLIC_GRAPHQL_ENDPOINT', 'https://api.test/graphql')
})

afterAll(() => {
  vi.unstubAllEnvs()
})

function renderOpinions(applicantId: string, query = DEFAULT_QUERY) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  function Wrapper({ children }: PropsWithChildren) {
    return (
      <QueryClientProvider client={queryClient}>
        <ToastProvider>{children}</ToastProvider>
      </QueryClientProvider>
    )
  }
  const rendered = renderHook(() => useApplicantOpinions(POSTING_ID, applicantId, query), {
    wrapper: Wrapper,
  })
  return { ...rendered, queryClient }
}

async function getFirstPageRows(tab: DocResultTab = 'ALL') {
  const { docEvaluationSummary } = await requestGraphQL(DocEvaluationSummaryDocument, {
    postingId: POSTING_ID,
    tab,
    page: 1,
  })
  return docEvaluationSummary.rows
}

beforeEach(() => {
  server.use(
    ...recruitmentPostingHandlers,
    ...documentEvaluationHandlers,
    ...documentResultHandlers,
    ...applicantOpinionsHandlers,
  )
})

describe('useApplicantOpinions', () => {
  it('취합 목록과 같은 이름·순위·평균·결과, 같은 페이지 앞뒤 지원자', async () => {
    const rows = await getFirstPageRows()
    const target = rows[1]
    const { result } = renderOpinions(target?.application.id ?? '')

    await waitFor(() => expect(result.current.data).toBeDefined())
    expect(result.current.data).toMatchObject({
      name: target?.application.user.name,
      rank: target?.rank,
      averageScore: target?.averageScore,
      // 지원서의 결과는 발표 전까지 가려져 목록 행의 결과
      result: toDocumentResult(target?.docResult ?? 'PENDING'),
      order: 2,
      previousApplicant: { applicantId: rows[0]?.application.id, page: 1 },
      nextApplicant: { applicantId: rows[2]?.application.id, page: 1 },
    })
    expect(result.current.data?.evaluators.length).toBeGreaterThan(0)
  })

  it('목록 처음 지원자는 이전 지원자 없음', async () => {
    const rows = await getFirstPageRows()
    const { result } = renderOpinions(rows[0]?.application.id ?? '')

    await waitFor(() => expect(result.current.data).toBeDefined())
    expect(result.current.data).toMatchObject({
      order: 1,
      previousApplicant: null,
      nextApplicant: { applicantId: rows[1]?.application.id, page: 1 },
    })
  })

  it('페이지 마지막 지원자의 다음은 다음 페이지 첫 지원자', async () => {
    const rows = await getFirstPageRows()
    const last = rows.at(-1)
    const { result } = renderOpinions(last?.application.id ?? '')

    await waitFor(() => expect(result.current.data?.nextApplicant).toBeTruthy())
    expect(result.current.data?.order).toBe(DOCUMENT_RESULT_PAGE_SIZE)
    expect(result.current.data?.nextApplicant?.page).toBe(2)
  })

  it('주소의 페이지에 없으면 바로 앞 페이지에서 찾음', async () => {
    const rows = await getFirstPageRows()
    const { result } = renderOpinions(rows[1]?.application.id ?? '', { ...DEFAULT_QUERY, page: 2 })

    await waitFor(() => expect(result.current.data).toBeDefined())
    expect(result.current.data).toMatchObject({
      order: 2,
      previousApplicant: { applicantId: rows[0]?.application.id, page: 1 },
      nextApplicant: { applicantId: rows[2]?.application.id, page: 1 },
    })
  })

  it('보던 목록과 바로 앞 페이지에 없는 지원자는 순서·이전·다음·결과 없이 표시', async () => {
    const rows = await getFirstPageRows()
    const { result } = renderOpinions(rows[0]?.application.id ?? '', {
      ...DEFAULT_QUERY,
      page: 3,
    })

    await waitFor(() => expect(result.current.data).toBeDefined())
    expect(result.current.data).toMatchObject({
      order: null,
      previousApplicant: null,
      nextApplicant: null,
      result: null,
    })
  })

  it('고른 결과는 바로 보이고 저장, 보던 탭에서 빠져도 순서·이전·다음 유지', async () => {
    const rows = await getFirstPageRows('HOLD')
    const target = rows[1]?.application.id ?? ''
    const { result, queryClient } = renderOpinions(target, HOLD_QUERY)
    await waitFor(() => expect(result.current.data?.order).toBe(2))
    const { order, totalCount, previousApplicant, nextApplicant } = result.current.data ?? {}

    act(() => result.current.changeResult('pass'))
    expect(result.current.data?.result).toBe('pass')

    await waitFor(
      async () =>
        expect(
          (await getFirstPageRows('HOLD')).map(({ application }) => application.id),
        ).not.toContain(target),
      { timeout: SAVE_TIMEOUT_MS },
    )
    // 저장 대기 값이 지워지고 목록 행도 없을 때 이 화면에서 고른 값으로 표시되는지 확인
    await waitFor(() => {
      expect(queryClient.isMutating()).toBe(0)
      expect(result.current.data?.rank).toBeNull()
    })
    expect(result.current.data?.result).toBe('pass')
    expect(result.current.data).toMatchObject({
      order,
      totalCount,
      previousApplicant,
      nextApplicant,
    })
  })

  it('공고 조회가 실패하면 결과 선택 없이 실패', async () => {
    server.use(
      graphqlApi.query('RecruitmentPosting', () =>
        HttpResponse.json({ errors: [{ message: '서버 오류' }], data: null }),
      ),
    )
    const rows = await getFirstPageRows()
    const { result } = renderOpinions(rows[0]?.application.id ?? '')

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(result.current.data).toBeUndefined()
  })

  it('없는 지원서는 찾을 수 없음', async () => {
    const { result } = renderOpinions('unknown-application')

    await waitFor(() => expect(result.current.isNotFound).toBe(true))
    expect(result.current.data).toBeUndefined()
  })
})
