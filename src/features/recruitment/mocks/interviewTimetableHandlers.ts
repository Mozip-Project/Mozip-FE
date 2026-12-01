import { delay, HttpResponse } from 'msw'
import type {
  AddInterviewTrackMutation,
  AddInterviewTrackMutationVariables,
  CancelInterviewTimetableEditMutation,
  CancelInterviewTimetableEditMutationVariables,
  ConfirmInterviewTimetableMutation,
  ConfirmInterviewTimetableMutationVariables,
  GenerateInterviewTimetableMutation,
  GenerateInterviewTimetableMutationVariables,
  InterviewTimetableFieldsFragment,
  InterviewTimetablePostingQuery,
  InterviewTimetablePostingQueryVariables,
  InterviewTimetableQuery,
  InterviewTimetableQueryVariables,
  StartInterviewTimetableEditMutation,
  StartInterviewTimetableEditMutationVariables,
  TimetableApplicationFieldsFragment,
  TimetableInterviewersQuery,
  TimetableInterviewersQueryVariables,
  TimetableInterviewFieldsFragment,
  UpdateInterviewMutation,
  UpdateInterviewMutationVariables,
} from '@/gql/graphql'
import { graphqlApi } from '@/mocks/graphqlApi'
import { MOCK_RESPONSE_DELAY_MS } from '@/mocks/responseDelay'
import {
  SAMPLE_INTERVIEW_RULE,
  SAMPLE_INTERVIEW_TIMETABLE,
  SAMPLE_TIMETABLE_APPLICANTS,
  SAMPLE_TIMETABLE_INTERVIEWERS,
} from './interviewTimetableSample'

// 모든 공고가 같은 샘플 지원자·운영진으로 공고별 타임테이블을 따로 가짐

type MockInterview = {
  id: string
  startAt: string
  track: number
  location: string | null
  applicantIds: string[]
  interviewerIds: string[]
}

type MockLayout = {
  trackCount: number
  interviews: MockInterview[]
}

type MockTimetable = MockLayout & {
  confirmedAt: string | null
  // 수정 시작 시점 배정, 수정 취소 시 되돌림
  editSnapshot: MockLayout | null
}

// 면접관 후보 조회용, 샘플 운영진은 단체와 관계없이 같음
const SAMPLE_ORGANIZATION_ID = 'timetable-sample-organization'

function toDateTime(date: string, time: string) {
  return `${date}T${time}:00+09:00`
}

const APPLICATIONS: TimetableApplicationFieldsFragment[] = SAMPLE_TIMETABLE_APPLICANTS.map(
  ({ id, name, positionName, availableTimes }) => ({
    id,
    user: { name },
    position: positionName ? { name: positionName } : null,
    availableTimes: availableTimes.map(({ date, time }) => toDateTime(date, time)),
  }),
)

const GENERATED_INTERVIEWS: MockInterview[] = SAMPLE_INTERVIEW_TIMETABLE.interviews.map(
  ({ id, date, time, track, applicantIds, interviewerIds, location }) => ({
    id,
    startAt: toDateTime(date, time),
    track,
    location,
    applicantIds,
    interviewerIds,
  }),
)

const SLOTS = SAMPLE_INTERVIEW_TIMETABLE.days.flatMap(({ date, times }) =>
  times.map((time) => ({ startAt: toDateTime(date, time) })),
)

const timetables = new Map<string, MockTimetable>()

// 처음에는 자동 배정 전, 서류 합격자 전원 미배정
function getTimetable(postingId: string) {
  const existing = timetables.get(postingId)
  if (existing) {
    return existing
  }
  const created: MockTimetable = {
    confirmedAt: null,
    editSnapshot: null,
    trackCount: SAMPLE_INTERVIEW_TIMETABLE.trackCount,
    interviews: [],
  }
  timetables.set(postingId, created)
  return created
}

function cloneInterviews(interviews: MockInterview[]) {
  return interviews.map((interview) => ({
    ...interview,
    applicantIds: [...interview.applicantIds],
    interviewerIds: [...interview.interviewerIds],
  }))
}

function cloneLayout({ trackCount, interviews }: MockLayout): MockLayout {
  return { trackCount, interviews: cloneInterviews(interviews) }
}

function isLocked(timetable: MockTimetable) {
  return timetable.confirmedAt !== null && timetable.editSnapshot === null
}

function toInterviewFields(interview: MockInterview): TimetableInterviewFieldsFragment {
  return {
    id: interview.id,
    startAt: interview.startAt,
    track: interview.track,
    location: interview.location,
    applicants: APPLICATIONS.filter(({ id }) => interview.applicantIds.includes(id)),
    interviewers: interview.interviewerIds.map((id) => ({ id })),
  }
}

// 서버처럼 면접 칸은 시작 시각·열 순
function toTimetableFields(timetable: MockTimetable): InterviewTimetableFieldsFragment {
  const assignedIds = new Set(timetable.interviews.flatMap(({ applicantIds }) => applicantIds))

  return {
    confirmedAt: timetable.confirmedAt,
    editing: timetable.editSnapshot !== null,
    trackCount: timetable.trackCount,
    slots: SLOTS,
    interviews: timetable.interviews
      .toSorted((a, b) => a.startAt.localeCompare(b.startAt) || a.track - b.track)
      .map(toInterviewFields),
    unassignedApplicants: APPLICATIONS.filter(({ id }) => !assignedIds.has(id)),
  }
}

function errorBody(code: string, message: string) {
  return { errors: [{ message, extensions: { code } }], data: null }
}

// 도착 칸에만 보내면 원래 칸에서 빼고, 비게 된 칸은 면접관과 함께 삭제
function takeFromOtherInterviews(
  timetable: MockTimetable,
  applicationIds: string[],
  interviewId: string | null,
) {
  timetable.interviews = timetable.interviews
    .map((interview) =>
      interview.id === interviewId
        ? interview
        : {
            ...interview,
            applicantIds: interview.applicantIds.filter((id) => !applicationIds.includes(id)),
          },
    )
    .filter((interview) => interview.id === interviewId || interview.applicantIds.length > 0)
}

const interviewTimetableHandlers = [
  graphqlApi.query<InterviewTimetablePostingQuery, InterviewTimetablePostingQueryVariables>(
    'InterviewTimetablePosting',
    async ({ variables }) => {
      await delay(MOCK_RESPONSE_DELAY_MS)
      return HttpResponse.json({
        data: {
          posting: {
            id: String(variables.id),
            ...SAMPLE_INTERVIEW_RULE,
            organization: { id: SAMPLE_ORGANIZATION_ID },
          },
        },
      })
    },
  ),

  graphqlApi.query<TimetableInterviewersQuery, TimetableInterviewersQueryVariables>(
    'TimetableInterviewers',
    async () => {
      await delay(MOCK_RESPONSE_DELAY_MS)
      return HttpResponse.json({
        data: {
          members: SAMPLE_TIMETABLE_INTERVIEWERS.map(
            ({ id, name, teamName, isRepresentative }) => ({
              id,
              role: isRepresentative ? 'REPRESENTATIVE' : 'OPERATOR',
              user: { name },
              team: teamName ? { name: teamName } : null,
            }),
          ),
        },
      })
    },
  ),

  graphqlApi.query<InterviewTimetableQuery, InterviewTimetableQueryVariables>(
    'InterviewTimetable',
    async ({ variables }) => {
      await delay(MOCK_RESPONSE_DELAY_MS)
      const timetable = getTimetable(String(variables.postingId))
      return HttpResponse.json({ data: { interviewTimetable: toTimetableFields(timetable) } })
    },
  ),

  graphqlApi.mutation<
    GenerateInterviewTimetableMutation,
    GenerateInterviewTimetableMutationVariables
  >('GenerateInterviewTimetable', async ({ variables }) => {
    await delay(MOCK_RESPONSE_DELAY_MS)
    const timetable = getTimetable(String(variables.postingId))
    if (timetable.confirmedAt) {
      return HttpResponse.json(
        errorBody('INTERVIEW_409', '확정된 타임테이블은 다시 생성할 수 없습니다.'),
      )
    }
    // 배정·면접관·장소는 새로 만들고 늘린 열은 유지
    timetable.interviews = cloneInterviews(GENERATED_INTERVIEWS)
    return HttpResponse.json({
      data: { generateInterviewTimetable: toTimetableFields(timetable) },
    })
  }),

  graphqlApi.mutation<AddInterviewTrackMutation, AddInterviewTrackMutationVariables>(
    'AddInterviewTrack',
    async ({ variables }) => {
      await delay(MOCK_RESPONSE_DELAY_MS)
      const timetable = getTimetable(String(variables.postingId))
      if (isLocked(timetable)) {
        return HttpResponse.json(
          errorBody('INTERVIEW_409', '확정된 타임테이블은 수정 모드에서만 바꿀 수 있습니다.'),
        )
      }
      timetable.trackCount += 1
      return HttpResponse.json({ data: { addInterviewTrack: toTimetableFields(timetable) } })
    },
  ),

  graphqlApi.mutation<UpdateInterviewMutation, UpdateInterviewMutationVariables>(
    'UpdateInterview',
    async ({ variables }) => {
      await delay(MOCK_RESPONSE_DELAY_MS)
      const timetable = getTimetable(String(variables.postingId))
      const { input } = variables
      const applicationIds = input.applicationIds?.map(String)
      const interviewerIds = input.interviewerMemberIds?.map(String)
      const changesAssignment = applicationIds !== undefined || interviewerIds !== undefined

      if (isLocked(timetable) && changesAssignment) {
        return HttpResponse.json(errorBody('INTERVIEW_409', '확정 후에는 장소만 바꿀 수 있습니다.'))
      }
      // 서버 설명: id가 없으면 startAt·track 자리의 칸, 없으면 새로 만듦
      const interviewAtSlot =
        input.id == null
          ? timetable.interviews.find(
              ({ startAt, track }) => startAt === input.startAt && track === input.track,
            )
          : timetable.interviews.find(({ id }) => id === String(input.id))
      if (input.id == null && !interviewAtSlot) {
        if (!input.startAt || input.track == null) {
          return HttpResponse.json(errorBody('COMMON_400', '칸의 시작 시각과 열이 필요합니다.'))
        }
        if (!applicationIds?.length) {
          return HttpResponse.json(
            errorBody('COMMON_400', '빈 칸에는 지원자를 함께 보내야 합니다.'),
          )
        }
        takeFromOtherInterviews(timetable, applicationIds, null)
        timetable.interviews.push({
          id: `interview-${crypto.randomUUID()}`,
          startAt: input.startAt,
          track: input.track,
          location: input.location ?? null,
          applicantIds: applicationIds,
          interviewerIds: interviewerIds ?? [],
        })
        return HttpResponse.json({ data: { updateInterview: toTimetableFields(timetable) } })
      }

      const interview = interviewAtSlot
      if (!interview) {
        return HttpResponse.json(errorBody('INTERVIEW_404', '면접을 찾을 수 없습니다.'))
      }
      if (applicationIds) {
        takeFromOtherInterviews(timetable, applicationIds, interview.id)
        interview.applicantIds = applicationIds
      }
      if (interviewerIds) {
        interview.interviewerIds = interviewerIds
      }
      if (input.location !== undefined) {
        interview.location = input.location
      }
      // 지원자가 없어진 칸은 면접관과 함께 삭제
      if (interview.applicantIds.length === 0) {
        timetable.interviews = timetable.interviews.filter(({ id }) => id !== interview.id)
      }
      return HttpResponse.json({ data: { updateInterview: toTimetableFields(timetable) } })
    },
  ),

  graphqlApi.mutation<
    StartInterviewTimetableEditMutation,
    StartInterviewTimetableEditMutationVariables
  >('StartInterviewTimetableEdit', async ({ variables }) => {
    await delay(MOCK_RESPONSE_DELAY_MS)
    const timetable = getTimetable(String(variables.postingId))
    if (!timetable.confirmedAt) {
      return HttpResponse.json(errorBody('INTERVIEW_409', '확정 전 타임테이블입니다.'))
    }
    timetable.editSnapshot ??= cloneLayout(timetable)
    return HttpResponse.json({
      data: { startInterviewTimetableEdit: toTimetableFields(timetable) },
    })
  }),

  graphqlApi.mutation<
    CancelInterviewTimetableEditMutation,
    CancelInterviewTimetableEditMutationVariables
  >('CancelInterviewTimetableEdit', async ({ variables }) => {
    await delay(MOCK_RESPONSE_DELAY_MS)
    const timetable = getTimetable(String(variables.postingId))
    if (!timetable.editSnapshot) {
      return HttpResponse.json(errorBody('INTERVIEW_409', '수정 중인 타임테이블이 없습니다.'))
    }
    Object.assign(timetable, timetable.editSnapshot, { editSnapshot: null })
    return HttpResponse.json({
      data: { cancelInterviewTimetableEdit: toTimetableFields(timetable) },
    })
  }),

  graphqlApi.mutation<
    ConfirmInterviewTimetableMutation,
    ConfirmInterviewTimetableMutationVariables
  >('ConfirmInterviewTimetable', async ({ variables }) => {
    await delay(MOCK_RESPONSE_DELAY_MS)
    const timetable = getTimetable(String(variables.postingId))
    if (isLocked(timetable)) {
      return HttpResponse.json(errorBody('INTERVIEW_409', '이미 확정된 타임테이블입니다.'))
    }
    if (toTimetableFields(timetable).unassignedApplicants.length > 0) {
      return HttpResponse.json(errorBody('INTERVIEW_409', '배정되지 않은 지원자가 있습니다.'))
    }
    timetable.confirmedAt = new Date().toISOString()
    timetable.editSnapshot = null
    return HttpResponse.json({
      data: { confirmInterviewTimetable: toTimetableFields(timetable) },
    })
  }),
]

export { interviewTimetableHandlers }
