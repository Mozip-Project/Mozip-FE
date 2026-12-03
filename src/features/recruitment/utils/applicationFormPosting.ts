import {
  POSTING_FILE_TYPE_BY_SERVER_VALUE,
  type PostingPosition,
  type PostingQuestion,
} from '@/features/posting/types'
import type { ApplicationFormPosting } from '@/features/recruitment/types'
import { toActivityColumns } from '@/features/recruitment/utils/activityTable'
import type { MyApplicationResponse } from '@/features/recruitment/utils/applicationDraft'
import type { PostingApplicationFormQuery } from '@/gql/graphql'
import { getIntervalStartTimes, toSlotKey } from '@/utils/timeSlot'

type ApplicationFormPostingResponse = PostingApplicationFormQuery['posting']
type QuestionResponse = ApplicationFormPostingResponse['questions'][number]
type InterviewTimeRangeResponse = ApplicationFormPostingResponse['interviewTimeRanges'][number]

// 공고 작성 명세 기본값
const DEFAULT_TEXT_MAX_LENGTH = 500
// 서버 설명의 활동 경험 최대 행 기본값
const DEFAULT_MAX_ACTIVITY_COUNT = 3
const INTERVIEW_AVAILABILITY_QUESTION_ID = 'interview-time'

function bySortOrder(a: { sortOrder: number }, b: { sortOrder: number }) {
  return a.sortOrder - b.sortOrder
}

function toPostingQuestion(question: QuestionResponse): PostingQuestion | null {
  const base = {
    id: question.id,
    title: question.title,
    description: question.description,
    isRequired: question.required,
  }

  switch (question.type) {
    case 'TEXT':
      return { ...base, type: 'text', maxLength: question.maxLength ?? DEFAULT_TEXT_MAX_LENGTH }
    // 서버가 설정 없는 문항의 첨부를 거절해 빈 설정은 받지 않음으로
    case 'FILE_LINK':
      return {
        ...base,
        type: 'file',
        acceptsFile: question.options?.acceptFile ?? false,
        acceptsLink: question.options?.acceptLink ?? false,
        fileTypes: (question.options?.fileTypes ?? []).flatMap(
          (fileType) => POSTING_FILE_TYPE_BY_SERVER_VALUE[fileType] ?? [],
        ),
      }
    // 활동 경험은 표로 옴
    case 'TABLE':
      return {
        ...base,
        type: 'activity',
        activityFields: toActivityColumns(question.options?.columns).filter(
          (column) => column !== 'name',
        ),
        maxActivityCount: question.options?.maxRows ?? DEFAULT_MAX_ACTIVITY_COUNT,
      }
    // 선택형은 공고 작성에서 만들 수 없어 지원서 화면 미지원
    case 'SINGLE_CHOICE':
    case 'MULTI_CHOICE':
      return null
  }
}

// 서버(InterviewSlotCalculator)와 같이 '면접 + 쉬는 시간' 간격으로 잘라 칸 시작 시각('YYYY-MM-DDTHH:mm'), 끈 칸 제외
// 서버 LocalTime은 'HH:mm' 또는 'HH:mm:ss'라 앞 5자리만 사용
// TODO: 서버가 지원자용 열린 블록(InterviewSlot)을 내려 주면 계산 대신 그 값 사용
function getInterviewSlots(
  ranges: readonly InterviewTimeRangeResponse[],
  interviewMinutes: number,
  breakMinutes: number,
) {
  return ranges
    .flatMap((range) => {
      const closedTimes = new Set(range.closedSlots.map((time) => time.slice(0, 5)))
      return getIntervalStartTimes(
        range.startTime.slice(0, 5),
        range.endTime.slice(0, 5),
        interviewMinutes,
        interviewMinutes + breakMinutes,
      )
        .filter((time) => !closedTimes.has(time))
        .map((time) => toSlotKey(range.date, time))
    })
    .sort()
}

function getQuestionsFor(
  posting: ApplicationFormPostingResponse,
  positionId: string | null,
): PostingQuestion[] {
  // position null은 공통 문항·전체 공통 면접 시간
  const isForPosition = (target: { position: { id: string } | null }) =>
    target.position === null || target.position.id === positionId
  const answerQuestions = posting.questions
    .filter(isForPosition)
    .sort(bySortOrder)
    .flatMap((question) => toPostingQuestion(question) ?? [])

  if (!posting.hasInterview) {
    return answerQuestions
  }

  const { interviewMinutes, breakMinutes } = posting

  // 면접 가능 시간은 문항이 아니라 hasInterview로 붙임(공고 상세 명세)
  const availabilityQuestion: PostingQuestion = {
    id: positionId
      ? `${positionId}-${INTERVIEW_AVAILABILITY_QUESTION_ID}`
      : INTERVIEW_AVAILABILITY_QUESTION_ID,
    type: 'availability',
    title: '면접 가능 시간 선택',
    description: '면접에 참석할 수 있는 시간을 모두 골라 주세요.',
    isRequired: true,
    // 면접 설정이 비어 있으면 서버도 열린 칸이 없음
    interviewSlots:
      interviewMinutes === null || breakMinutes === null
        ? []
        : getInterviewSlots(
            posting.interviewTimeRanges.filter(isForPosition),
            interviewMinutes,
            breakMinutes,
          ),
    interviewMinutes: interviewMinutes ?? 0,
  }
  return [...answerQuestions, availabilityQuestion]
}

function toApplicationFormPosting(posting: ApplicationFormPostingResponse): ApplicationFormPosting {
  const common = { title: posting.title, requiresProfilePhoto: posting.profilePhotoRequired }

  if (posting.noPosition) {
    return { ...common, positions: null, questions: getQuestionsFor(posting, null) }
  }

  const positions = [...posting.positions].sort(bySortOrder).map((position) => ({
    id: position.id,
    name: position.name,
    // 서버 조회는 쿠키가 없어 지원 여부를 몰라 화면에서 markAppliedPositions로 채움
    appliedAt: null,
    questions: getQuestionsFor(posting, position.id),
  }))
  return { ...common, positions, questions: [] }
}

// 제출한 지원서의 포지션만 지원 완료, 임시 저장(submittedAt null)은 다시 고를 수 있음
function markAppliedPositions(
  positions: readonly PostingPosition[],
  myApplications: readonly Pick<MyApplicationResponse, 'submittedAt' | 'position'>[],
): PostingPosition[] {
  const submittedAtByPositionId = new Map(
    myApplications.flatMap(({ position, submittedAt }) =>
      position && submittedAt ? [[position.id, submittedAt] as const] : [],
    ),
  )
  return positions.map((position) => ({
    ...position,
    appliedAt: submittedAtByPositionId.get(position.id) ?? null,
  }))
}

export { DEFAULT_TEXT_MAX_LENGTH, markAppliedPositions, toApplicationFormPosting }
