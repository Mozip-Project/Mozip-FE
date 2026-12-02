import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { interviewTimetableHandlers } from '@/features/recruitment/mocks/interviewTimetableHandlers'
import { toInterviewTimetable } from '@/features/recruitment/utils/interviewTimetableResponse'
import {
  GenerateInterviewTimetableDocument,
  InterviewTimetableDocument,
  type UpdateInterviewMutation,
  type UpdateInterviewMutationVariables,
} from '@/gql/graphql'
import { requestGraphQL } from '@/lib/graphqlClient'
import { graphqlApi } from '@/mocks/graphqlApi'
import { server } from '@/mocks/server'
import { useInterviewTimetable } from './useInterviewTimetable'
import type { PropsWithChildren } from 'react'

const showToast = vi.fn()
vi.mock('@/providers/toastProvider', () => ({ useToast: () => ({ showToast }) }))

const DATE = '2026-10-21'
// 샘플 자동 배정에서 비어 있는 칸
const EMPTY_SLOT = { date: DATE, time: '15:05', track: 1 }
const OTHER_EMPTY_SLOT = { date: DATE, time: '15:30', track: 1 }

let postingCount = 0

beforeAll(() => {
  vi.stubEnv('NEXT_PUBLIC_GRAPHQL_ENDPOINT', 'https://api.test/graphql')
})

afterAll(() => {
  vi.unstubAllEnvs()
})

beforeEach(() => {
  showToast.mockClear()
  server.use(...interviewTimetableHandlers)
})

async function getServerTimetable(postingId: string) {
  const data = await requestGraphQL(InterviewTimetableDocument, { postingId })
  return toInterviewTimetable(data.interviewTimetable).timetable
}

// MSW는 공고마다 타임테이블을 따로 두어 테스트마다 새 공고 사용
async function renderTimetable() {
  postingCount += 1
  const postingId = `sync-test-${postingCount}`
  const data = await requestGraphQL(GenerateInterviewTimetableDocument, { postingId })
  const { timetable, applicants, status } = toInterviewTimetable(data.generateInterviewTimetable)

  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  function Wrapper({ children }: PropsWithChildren) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  }

  const view = renderHook(
    () =>
      useInterviewTimetable({
        postingId,
        initialTimetable: timetable,
        initialStatus: status,
        applicants,
      }),
    { wrapper: Wrapper },
  )
  const unassignedId = timetable.unassignedApplicantIds[0] ?? ''
  return { ...view, postingId, unassignedId }
}

function findInterviewOf(
  timetable: Awaited<ReturnType<typeof getServerTimetable>>,
  applicantId: string,
) {
  return timetable.interviews.find(({ applicantIds }) => applicantIds.includes(applicantId))
}

describe('useInterviewTimetable 서버 반영', () => {
  it('빈 칸에 놓으면 서버에 칸을 만들고 화면의 임시 id를 서버 id로 교체', async () => {
    const { result, postingId, unassignedId } = await renderTimetable()

    act(() => result.current.toggleSelect({ applicantIds: [unassignedId], fromInterviewId: null }))
    act(() => result.current.moveTo(EMPTY_SLOT))

    const serverTimetable = await waitFor(async () => {
      const timetable = await getServerTimetable(postingId)
      expect(findInterviewOf(timetable, unassignedId)).toMatchObject(EMPTY_SLOT)
      return timetable
    })
    await waitFor(() =>
      expect(findInterviewOf(result.current.timetable, unassignedId)?.id).toBe(
        findInterviewOf(serverTimetable, unassignedId)?.id,
      ),
    )
  })

  it('생성 응답 전에 같은 카드를 또 옮겨도 서버 id로 이어서 반영', async () => {
    const { result, postingId, unassignedId } = await renderTimetable()

    act(() => result.current.toggleSelect({ applicantIds: [unassignedId], fromInterviewId: null }))
    act(() => result.current.moveTo(EMPTY_SLOT))
    const localId = findInterviewOf(result.current.timetable, unassignedId)?.id ?? null
    act(() =>
      result.current.toggleSelect({ applicantIds: [unassignedId], fromInterviewId: localId }),
    )
    act(() => result.current.moveTo(OTHER_EMPTY_SLOT))

    const serverTimetable = await waitFor(async () => {
      const timetable = await getServerTimetable(postingId)
      expect(findInterviewOf(timetable, unassignedId)).toMatchObject(OTHER_EMPTY_SLOT)
      expect(timetable.interviews).not.toContainEqual(expect.objectContaining(EMPTY_SLOT))
      return timetable
    })
    // 화면 id도 마지막 생성 응답의 서버 id여야 다음 조작이 실패하지 않음
    await waitFor(() =>
      expect(findInterviewOf(result.current.timetable, unassignedId)?.id).toBe(
        findInterviewOf(serverTimetable, unassignedId)?.id,
      ),
    )
    expect(showToast).not.toHaveBeenCalled()
  })

  it('다시 생성 응답 전의 조작은 받지 않아 화면과 서버가 같음', async () => {
    const { result, postingId, unassignedId } = await renderTimetable()

    act(() => result.current.regenerate())
    act(() => result.current.toggleSelect({ applicantIds: [unassignedId], fromInterviewId: null }))
    act(() => result.current.moveTo(EMPTY_SLOT))

    await waitFor(async () => {
      const timetable = await getServerTimetable(postingId)
      expect(timetable.unassignedApplicantIds).toContain(unassignedId)
      expect(result.current.timetable).toEqual(timetable)
    })
  })

  it('서버 반영에 실패하면 안내하고 서버 값으로 되돌림', async () => {
    const { result, unassignedId } = await renderTimetable()
    server.use(
      graphqlApi.mutation<UpdateInterviewMutation, UpdateInterviewMutationVariables>(
        'UpdateInterview',
        () =>
          HttpResponse.json({
            errors: [{ message: '면접관 시간 겹침', extensions: { code: 'INTERVIEW_409' } }],
            data: null,
          }),
        { once: true },
      ),
    )

    act(() => result.current.toggleSelect({ applicantIds: [unassignedId], fromInterviewId: null }))
    act(() => result.current.moveTo(EMPTY_SLOT))
    expect(result.current.timetable.unassignedApplicantIds).not.toContain(unassignedId)

    await waitFor(() =>
      expect(showToast).toHaveBeenCalledWith(expect.objectContaining({ icon: 'error' })),
    )
    await waitFor(() =>
      expect(result.current.timetable.unassignedApplicantIds).toContain(unassignedId),
    )
  })
})

describe('useInterviewTimetable 확정·수정', () => {
  // 미배정 지원자를 서로 다른 빈 칸에 하나씩 배정
  function assignAllUnassigned(result: Awaited<ReturnType<typeof renderTimetable>>['result']) {
    const unassignedIds = [...result.current.timetable.unassignedApplicantIds]
    for (const [index, applicantId] of unassignedIds.entries()) {
      act(() => result.current.toggleSelect({ applicantIds: [applicantId], fromInterviewId: null }))
      act(() =>
        result.current.moveTo({
          date: DATE,
          time: index === 0 ? '15:05' : '15:30',
          track: index + 1,
        }),
      )
    }
  }

  it('미배정 지원자가 남아 서버가 거절하면 확정 상태로 바꾸지 않음', async () => {
    const { result } = await renderTimetable()

    let isSaved = true
    await act(async () => {
      isSaved = await result.current.confirm()
    })

    expect(isSaved).toBe(false)
    expect(result.current.mode).toBe('assign')
  })

  it('확정 → 수정 → 수정 취소하면 확정 때 배정으로 돌아옴', async () => {
    const { result, postingId } = await renderTimetable()
    act(() => result.current.addTrack())
    assignAllUnassigned(result)

    let isSaved = false
    await act(async () => {
      isSaved = await result.current.confirm()
    })
    expect(isSaved).toBe(true)
    expect(result.current.mode).toBe('view')
    const confirmedTimetable = await getServerTimetable(postingId)

    act(() => result.current.startEdit())
    expect(result.current.mode).toBe('edit')
    const movedId = confirmedTimetable.interviews[0]?.applicantIds[0] ?? ''
    act(() =>
      result.current.toggleSelect({
        applicantIds: [movedId],
        fromInterviewId: findInterviewOf(result.current.timetable, movedId)?.id ?? null,
      }),
    )
    act(() => result.current.moveTo(OTHER_EMPTY_SLOT))
    await waitFor(async () =>
      expect(findInterviewOf(await getServerTimetable(postingId), movedId)).toMatchObject(
        OTHER_EMPTY_SLOT,
      ),
    )

    act(() => result.current.cancelEdit())
    expect(result.current.mode).toBe('view')
    await waitFor(() =>
      expect(findInterviewOf(result.current.timetable, movedId)).toMatchObject(
        findInterviewOf(confirmedTimetable, movedId) ?? {},
      ),
    )
    expect(showToast).not.toHaveBeenCalled()
  })
})
