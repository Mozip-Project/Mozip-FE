import {
  useIsMutating,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query'
import {
  MESSAGE_ALREADY_SENT_CODE,
  RESULT_NOTICE_POLL_INTERVAL_MS,
  type ResultNoticeTarget,
} from '@/features/recruitment/types/resultNotice'
import type {
  DocEvaluationApplicationsQueryVariables,
  DocEvaluationSummaryQueryVariables,
  DocResult,
  InterviewInput,
  MessageStatus,
  PostingApplicationsQueryVariables,
} from '@/gql/graphql'
import { ApiError } from '@/lib/apiError'
import {
  addInterviewTrack,
  cancelInterviewTimetableEdit,
  confirmDocResult,
  confirmInterviewTimetable,
  getDocEvaluationApplicationChips,
  getDocEvaluationApplicationDetail,
  getDocEvaluationApplications,
  generateInterviewTimetable,
  getApplicantOpinions,
  getDocEvaluationSummary,
  getInterviewTimetable,
  getInterviewTimetablePosting,
  getMyDocEvaluation,
  getOpinionEvaluators,
  getPostingApplications,
  getPostingQuestions,
  getRecruitmentPosting,
  getResultMessageProgress,
  getResultMessages,
  getTimetableInterviewers,
  saveDocEvaluation,
  saveResultMessage,
  sendResultMessages,
  setDocResult,
  startInterviewTimetableEdit,
  updateInterview,
} from './api'
import { recruitmentKeys, recruitmentMutationKeys } from './keys'

const DOC_RESULT_CONFIRMED_CODE = 'EVALUATION_423'

// 모집 관리 화면과 LNB가 같은 캐시 사용
function useRecruitmentPostingQuery(postingId: string) {
  return useQuery({
    queryKey: recruitmentKeys.posting(postingId),
    queryFn: () => getRecruitmentPosting(postingId),
  })
}

function usePostingApplicationsQuery(variables: PostingApplicationsQueryVariables) {
  const postingId = String(variables.postingId)

  return useQuery({
    queryKey: recruitmentKeys.applicationList(variables),
    queryFn: () => getPostingApplications(variables),
    placeholderData: (previousData, previousQuery) =>
      previousQuery?.queryKey[1] === postingId ? previousData : undefined,
  })
}

type DocEvaluationApplicationsQueryOptions = {
  enabled?: boolean
  // 조건 변경 중 이전 공고의 목록은 남기지 않음
  shouldKeepPreviousData?: boolean
}

function useDocEvaluationApplicationsQuery(
  variables: DocEvaluationApplicationsQueryVariables,
  { enabled = true, shouldKeepPreviousData = false }: DocEvaluationApplicationsQueryOptions = {},
) {
  const postingId = String(variables.postingId)

  return useQuery({
    queryKey: recruitmentKeys.docEvaluationList(variables),
    queryFn: () => getDocEvaluationApplications(variables),
    enabled,
    placeholderData: (previousData, previousQuery) =>
      shouldKeepPreviousData && previousQuery?.queryKey[1] === postingId ? previousData : undefined,
  })
}

// 명세상 화면 진입 때 한 번만 받고 지원자 전환에는 다시 받지 않음
function useDocEvaluationApplicationChipsQuery(postingId: string) {
  return useQuery({
    queryKey: recruitmentKeys.docEvaluationChips(postingId),
    queryFn: () => getDocEvaluationApplicationChips(postingId),
    staleTime: Infinity,
  })
}

function useDocEvaluationApplicationDetailQuery(postingId: string, applicationId: string) {
  return useQuery({
    queryKey: recruitmentKeys.docEvaluationApplication(postingId, applicationId),
    queryFn: () => getDocEvaluationApplicationDetail(applicationId),
  })
}

// 공고 문항은 지원자마다 같아 화면 진입 때 한 번만 받음
function usePostingQuestionsQuery(postingId: string) {
  return useQuery({
    queryKey: recruitmentKeys.postingQuestions(postingId),
    queryFn: () => getPostingQuestions(postingId),
    staleTime: Infinity,
  })
}

function useMyDocEvaluationQuery(postingId: string, applicationId: string) {
  return useQuery({
    queryKey: recruitmentKeys.myDocEvaluation(postingId, applicationId),
    queryFn: () => getMyDocEvaluation(applicationId),
  })
}

type DocEvaluationChips = Awaited<ReturnType<typeof getDocEvaluationApplicationChips>>

function useSaveDocEvaluationMutation(postingId: string, applicationId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: recruitmentMutationKeys.saveDocEvaluation(postingId, applicationId),
    mutationFn: saveDocEvaluation,
    // 자동, 이탈, 저장 버튼 저장을 보낸 순서대로 처리해 늦게 도착한 이전 저장이 최신 평가를 덮지 않도록 처리
    scope: { id: `doc-evaluation-${postingId}` },
    onSuccess: async ({ evaluation }, { input, submit }) => {
      const applicationId = String(input.applicationId)
      // 저장 전에 시작한 조회가 늦게 끝나 저장 결과를 덮지 않도록 취소
      await Promise.all([
        queryClient.cancelQueries({
          queryKey: recruitmentKeys.myDocEvaluation(postingId, applicationId),
        }),
        queryClient.cancelQueries({ queryKey: recruitmentKeys.docEvaluationChips(postingId) }),
      ])
      queryClient.setQueryData(
        recruitmentKeys.myDocEvaluation(postingId, applicationId),
        evaluation,
      )
      queryClient.setQueryData<DocEvaluationChips>(
        recruitmentKeys.docEvaluationChips(postingId),
        (chips) =>
          chips?.map((chip) =>
            chip.application.id === applicationId
              ? { ...chip, myEvaluationStatus: evaluation.status }
              : chip,
          ),
      )

      if (submit) {
        void queryClient.invalidateQueries({ queryKey: recruitmentKeys.docEvaluations(postingId) })
        void queryClient.invalidateQueries({ queryKey: recruitmentKeys.docSummaries(postingId) })
      }
    },
    // 다른 운영진이 결과를 확정했으면 공고를 다시 받아 읽기 전용으로 전환
    onError: (error) => {
      if (error instanceof ApiError && error.code === DOC_RESULT_CONFIRMED_CODE) {
        void queryClient.invalidateQueries({ queryKey: recruitmentKeys.posting(postingId) })
      }
    },
  })
}

// 화면을 떠난 뒤 끝나지 않은 이탈 저장 포함
function useIsSavingDocEvaluation(postingId: string, applicationId: string) {
  return (
    useIsMutating({
      mutationKey: recruitmentMutationKeys.saveDocEvaluation(postingId, applicationId),
    }) > 0
  )
}

// 조건 변경 중에는 같은 공고의 이전 목록 유지
function useDocEvaluationSummaryQuery(
  variables: DocEvaluationSummaryQueryVariables,
  { enabled = true }: { enabled?: boolean } = {},
) {
  const postingId = String(variables.postingId)

  return useQuery({
    queryKey: recruitmentKeys.docSummaryList(variables),
    queryFn: () => getDocEvaluationSummary(variables),
    enabled,
    placeholderData: (previousData, previousQuery) =>
      previousQuery?.queryKey[1] === postingId ? previousData : undefined,
  })
}

// 안 보는 탭 캐시는 바뀌기 전 집계가 남아 있어 삭제
function refreshDocResultLists(queryClient: QueryClient, postingId: string) {
  const listsKey = recruitmentKeys.docSummaries(postingId)
  queryClient.removeQueries({ queryKey: listsKey, type: 'inactive' })
  return queryClient.invalidateQueries({ queryKey: listsKey })
}

// 서버는 한 요청에 지원서 하나라 지원서마다 저장하고 저장된 지원서 id를 반환
// 일부만 실패해도 성공한 결과를 반영하도록 에러로 던지지 않고, 전부 끝난 뒤 재조회
function useSetDocResultsMutation(postingId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (changes: ReadonlyMap<string, DocResult>) => {
      const entries = [...changes]
      const outcomes = await Promise.allSettled(
        entries.map(([applicationId, result]) => setDocResult({ applicationId, result })),
      )
      return new Set(
        entries.flatMap(([applicationId], index) =>
          outcomes[index]?.status === 'fulfilled' ? [applicationId] : [],
        ),
      )
    },
    onSettled: () =>
      Promise.all([
        refreshDocResultLists(queryClient, postingId),
        queryClient.invalidateQueries({ queryKey: recruitmentKeys.applications(postingId) }),
        queryClient.invalidateQueries({
          queryKey: recruitmentKeys.applicantOpinionsAll(postingId),
        }),
      ]),
  })
}

// 재조회까지 기다려 팝업이 닫힐 때 확정 후 화면 표시
function useConfirmDocResultMutation(postingId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => confirmDocResult(postingId),
    onSettled: () => {
      queryClient.removeQueries({
        queryKey: recruitmentKeys.docSummaries(postingId),
        type: 'inactive',
      })
      return queryClient.invalidateQueries({ queryKey: recruitmentKeys.all(postingId) })
    },
  })
}

type ResultMessages = Awaited<ReturnType<typeof getResultMessages>>

type ResultMessageStatuses = Record<
  ResultNoticeTarget,
  { message: { status: MessageStatus } | null }
>

function isSendingMessage(data: ResultMessageStatuses | undefined) {
  return data?.pass.message?.status === 'SENDING' || data?.fail.message?.status === 'SENDING'
}

function useResultMessagesQuery(postingId: string) {
  return useQuery({
    queryKey: recruitmentKeys.resultMessages(postingId),
    queryFn: () => getResultMessages(postingId),
  })
}

// 전체 조회가 발송 중인 동안 진행률 폴링, 끝난 걸 보면 전체 조회 갱신
// 이전 발송의 캐시로 건너뛰지 않도록 켜질 때마다 바로 조회, 갱신이 취소돼도 다음 폴링에서 다시 갱신
function useResultMessageProgressQuery(postingId: string, isSending: boolean) {
  const queryClient = useQueryClient()

  return useQuery({
    queryKey: recruitmentKeys.resultMessageProgress(postingId),
    queryFn: async () => {
      const progress = await getResultMessageProgress(postingId)
      if (!isSendingMessage(progress)) {
        void queryClient.invalidateQueries({ queryKey: recruitmentKeys.resultMessages(postingId) })
      }
      return progress
    },
    enabled: isSending,
    staleTime: 0,
    refetchInterval: RESULT_NOTICE_POLL_INTERVAL_MS,
  })
}

// 초안 저장, 발송과 같은 순서로 처리
function useSaveResultMessageMutation(postingId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: saveResultMessage,
    scope: { id: `result-message-${postingId}` },
    onSuccess: async (message, { target }) => {
      const queryKey = recruitmentKeys.resultMessages(postingId)
      await queryClient.cancelQueries({ queryKey })
      queryClient.setQueryData<ResultMessages>(
        queryKey,
        (data) => data && { ...data, [target]: { ...data[target], message } },
      )
    },
    // 다른 운영진이 이미 보냈으면 다시 받아 발송 상태로 전환
    onError: (error) => {
      if (error instanceof ApiError && error.code === MESSAGE_ALREADY_SENT_CODE) {
        void queryClient.invalidateQueries({ queryKey: recruitmentKeys.resultMessages(postingId) })
      }
    },
  })
}

// 발송, 응답을 캐시에 반영해 진행률 조회 시작
function useSendResultMessagesMutation(postingId: string) {
  const queryClient = useQueryClient()
  const queryKey = recruitmentKeys.resultMessages(postingId)

  return useMutation({
    mutationFn: (targets: readonly ResultNoticeTarget[]) => sendResultMessages(postingId, targets),
    scope: { id: `result-message-${postingId}` },
    // 발송 전 상태로 늦게 끝난 조회가 덮지 않도록 취소 후 반영
    onSuccess: async (data) => {
      await queryClient.cancelQueries({ queryKey })
      queryClient.setQueryData(queryKey, data)
    },
    // 이미 발송됐으면 다시 조회
    onError: (error) => {
      if (error instanceof ApiError && error.code === MESSAGE_ALREADY_SENT_CODE) {
        void queryClient.invalidateQueries({ queryKey })
      }
    },
  })
}

// 서버는 자동 배정을 만들지 않아 칸이 하나도 없을 때만 한 번 생성, 다시 부르면 직접 옮긴 배정·면접관·장소가 지워짐
async function getOrGenerateInterviewTimetable(postingId: string) {
  const timetable = await getInterviewTimetable(postingId)
  const isNotGenerated = timetable.interviews.length === 0 && timetable.confirmedAt === null
  return isNotGenerated ? generateInterviewTimetable(postingId) : timetable
}

// 화면이 첫 응답으로 상태를 만들고 이후 재조회를 따르지 않아, 들어올 때마다 새로 받음
function useInterviewTimetableQuery(postingId: string) {
  return useQuery({
    queryKey: recruitmentKeys.interviewTimetable(postingId),
    queryFn: () => getOrGenerateInterviewTimetable(postingId),
    refetchOnMount: 'always',
  })
}

function useInterviewTimetablePostingQuery(postingId: string) {
  return useQuery({
    queryKey: recruitmentKeys.interviewTimetablePosting(postingId),
    queryFn: () => getInterviewTimetablePosting(postingId),
  })
}

// 공고의 단체를 받은 뒤 조회
function useTimetableInterviewersQuery(organizationId: string | undefined) {
  return useQuery({
    queryKey: recruitmentKeys.timetableInterviewers(organizationId ?? ''),
    queryFn: () => getTimetableInterviewers(organizationId ?? ''),
    enabled: organizationId !== undefined,
  })
}

// 화면이 먼저 바뀌고 서버 반영은 순서대로, 타임테이블 캐시는 다음 진입 때 다시 받도록 stale 처리
function useInterviewTimetableMutations(postingId: string) {
  const queryClient = useQueryClient()
  const queryKey = recruitmentKeys.interviewTimetable(postingId)
  const markStale = () => queryClient.invalidateQueries({ queryKey, refetchType: 'none' })

  const generate = useMutation({
    mutationFn: () => generateInterviewTimetable(postingId),
    onSuccess: (data) => queryClient.setQueryData(queryKey, data),
  })
  const addTrack = useMutation({
    mutationFn: () => addInterviewTrack(postingId),
    onSuccess: markStale,
  })
  const update = useMutation({
    mutationFn: (input: InterviewInput) => updateInterview({ postingId, input }),
    onSuccess: markStale,
  })

  // 결과 안내 등 확정 여부를 쓰는 다른 화면도 다시 받도록 공고 아래 전체 무효화
  const confirm = useMutation({
    mutationFn: () => confirmInterviewTimetable(postingId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: recruitmentKeys.all(postingId) }),
  })
  const startEdit = useMutation({
    mutationFn: () => startInterviewTimetableEdit(postingId),
    onSuccess: markStale,
  })
  const cancelEdit = useMutation({
    mutationFn: () => cancelInterviewTimetableEdit(postingId),
    onSuccess: (data) => queryClient.setQueryData(queryKey, data),
  })

  // 실패 후 서버 값으로 되돌릴 때
  const reload = () =>
    queryClient.fetchQuery({
      queryKey,
      queryFn: () => getInterviewTimetable(postingId),
      staleTime: 0,
    })

  return { generate, addTrack, update, confirm, startEdit, cancelEdit, reload }
}

function useApplicantOpinionsQuery(postingId: string, applicantId: string) {
  return useQuery({
    queryKey: recruitmentKeys.applicantOpinions(postingId, applicantId),
    queryFn: () => getApplicantOpinions(applicantId),
  })
}

// 지원서의 단체를 받은 뒤 조회
function useOpinionEvaluatorsQuery(organizationId: string | undefined) {
  return useQuery({
    queryKey: recruitmentKeys.opinionEvaluators(organizationId ?? ''),
    queryFn: () => getOpinionEvaluators(organizationId ?? ''),
    enabled: organizationId !== undefined,
  })
}

export {
  useApplicantOpinionsQuery,
  useConfirmDocResultMutation,
  useDocEvaluationApplicationChipsQuery,
  useDocEvaluationApplicationDetailQuery,
  useDocEvaluationApplicationsQuery,
  useDocEvaluationSummaryQuery,
  useInterviewTimetableMutations,
  useInterviewTimetablePostingQuery,
  useInterviewTimetableQuery,
  useIsSavingDocEvaluation,
  useMyDocEvaluationQuery,
  useOpinionEvaluatorsQuery,
  usePostingApplicationsQuery,
  usePostingQuestionsQuery,
  useRecruitmentPostingQuery,
  useResultMessageProgressQuery,
  useResultMessagesQuery,
  useSaveDocEvaluationMutation,
  useSaveResultMessageMutation,
  useSendResultMessagesMutation,
  useSetDocResultsMutation,
  useTimetableInterviewersQuery,
}
