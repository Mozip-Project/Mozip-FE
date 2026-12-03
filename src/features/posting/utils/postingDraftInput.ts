import type { PostingCreateValues } from '@/features/posting/schemas/postingCreateValues'
import { ACTIVITY_FIELDS, type PostingQuestion } from '@/features/posting/schemas/postingFormSchema'
import {
  type RecruitTimeLock,
  ACTIVITY_QUESTION_COLUMN_TITLE,
  INTERVIEW_SLOT_MINUTES,
  POSTING_FILE_TYPE_SERVER_VALUE,
} from '@/features/posting/types'
import type {
  InterviewTimeRangeInput,
  PostingDraftInput,
  QuestionInput,
  QuestionOptionsInput,
  QuestionType,
} from '@/gql/graphql'
import { toSeoulDateTime } from '@/utils/date'
import { getDefaultTime } from '@/utils/time'
import { getSlotEndTime, groupSlotKeysByDate } from '@/utils/timeSlot'
import { getSlotBlocks, TIMETABLE_SLOT_TIMES } from './interviewTimetable'
import type { PostingCreateStep } from './postingCreateSteps'
import type { SavedPosition } from './postingDraftValues'

type DraftStepId = Exclude<PostingCreateStep['id'], 'review'>

const RESULT_DATE_TIME = '00:00'
// 업로드 전에 줄이는 대표 이미지의 긴 쪽 크기
const MAIN_IMAGE_MAX_SIDE_PX = 1600

// 활동 경험은 표(TABLE)로 저장
const QUESTION_TYPE_INPUT = {
  text: 'TEXT',
  activity: 'TABLE',
  file: 'FILE_LINK',
} satisfies Record<PostingQuestion['type'], QuestionType>

type DraftInputContext = {
  // 새로 업로드한 대표 이미지의 fileKey. 없으면 images를 보내지 않아 서버 값 유지
  mainImageFileKey?: string
  // 최근 저장 응답의 포지션, 문항 묶음과 같은 순서
  savedPositions: readonly SavedPosition[]
}

function toNullableText(value: string) {
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}

function toOptionalNumber(value: string | null) {
  return value === null ? null : Number(value)
}

// 새 이미지는 대표 한 장, 저장된 이미지만 있으면 생략해 서버 값 유지, 둘 다 없으면 빈 배열로 삭제
function toImagesInput(values: PostingCreateValues, mainImageFileKey?: string) {
  if (mainImageFileKey) {
    return { images: [{ fileKey: mainImageFileKey, sortOrder: 0, isRepresentative: true }] }
  }
  return values.savedMainImageUrl ? {} : { images: [] }
}

// 지역·회비·직접 입력 자격은 null이 지움이라 끈 항목도 null로 전송
// 첫 저장이 공고 생성이라 면접 여부·사진 필수도 전송
function toInfoInput(
  values: PostingCreateValues,
  hasInterview: boolean,
  mainImageFileKey?: string,
): PostingDraftInput {
  return {
    title: values.title.trim(),
    content: values.content,
    region: values.publicItems.includes('region') ? toNullableText(values.region) : null,
    fee: values.publicItems.includes('fee') ? toNullableText(values.fee) : null,
    allowEnrolled: values.qualifications.includes('student'),
    allowOnLeave: values.qualifications.includes('leaveOfAbsence'),
    eligibilityNote: values.qualifications.includes('custom')
      ? toNullableText(values.customQualification)
      : null,
    hasInterview,
    profilePhotoRequired: values.requiresProfilePhoto,
    ...toImagesInput(values, mainImageFileKey),
  }
}

// 발표일은 날짜만 골라 한국 0시로, 서류 발표일은 면접 공고만 사용
function toResultDateTime(date: string | null) {
  return date ? toSeoulDateTime(date, RESULT_DATE_TIME) : null
}

function toScheduleInput(values: PostingCreateValues, hasInterview: boolean): PostingDraftInput {
  const { recruitStartDate, recruitEndDate } = values

  return {
    recruitStartAt: recruitStartDate
      ? toSeoulDateTime(recruitStartDate, values.recruitStartTime ?? getDefaultTime('start'))
      : null,
    recruitEndAt: recruitEndDate
      ? toSeoulDateTime(recruitEndDate, values.recruitEndTime ?? getDefaultTime('end'))
      : null,
    docResultScheduledAt: hasInterview ? toResultDateTime(values.documentResultDate) : null,
    finalResultScheduledAt: toResultDateTime(values.finalResultDate),
    activityStartedOn: values.activityStartDate,
    activityEndedOn: values.activityEndDate,
  }
}

function isSamePositionNames(names: string[], savedPositions: readonly SavedPosition[]) {
  return (
    names.length === savedPositions.length &&
    names.every((name, index) => name === savedPositions[index]?.name)
  )
}

// 포지션은 보낼 때마다 새 id로 다시 만들어져 문항 연결이 끊기므로 바뀐 경우에만 전송
function toMethodInput(
  values: PostingCreateValues,
  savedPositions: readonly SavedPosition[],
): PostingDraftInput {
  switch (values.recruitType) {
    case null:
      return {}
    case 'integrated':
      return { noPosition: true }
    case 'position': {
      const names = values.positions.map(({ name }) => name)
      if (isSamePositionNames(names, savedPositions)) {
        return { noPosition: false }
      }
      return {
        noPosition: false,
        positions: names.map((name, sortOrder) => ({ name, sortOrder })),
      }
    }
  }
}

function toActivityOptionsInput({
  activityFields,
  maxActivityCount,
}: PostingQuestion): QuestionOptionsInput {
  const enabledFields = ACTIVITY_FIELDS.filter((field) => activityFields.includes(field))

  return {
    columns: [
      ACTIVITY_QUESTION_COLUMN_TITLE.name,
      ...enabledFields.map((field) => ACTIVITY_QUESTION_COLUMN_TITLE[field]),
    ],
    maxRows: maxActivityCount,
  }
}

function toFileOptionsInput({
  acceptsFile,
  acceptsLink,
  fileTypes,
}: PostingQuestion): QuestionOptionsInput {
  return {
    acceptFile: acceptsFile,
    acceptLink: acceptsLink,
    fileTypes: fileTypes.map((fileType) => POSTING_FILE_TYPE_SERVER_VALUE[fileType]),
  }
}

function toQuestionOptionsInput(question: PostingQuestion) {
  switch (question.type) {
    case 'activity':
      return toActivityOptionsInput(question)
    case 'file':
      return toFileOptionsInput(question)
    case 'text':
      return null
  }
}

function toQuestionInput(
  question: PostingQuestion,
  sortOrder: number,
  positionId: string | null,
): QuestionInput {
  const maxLength = Number(question.maxLength)

  return {
    positionId,
    type: QUESTION_TYPE_INPUT[question.type],
    title: question.title.trim(),
    description: toNullableText(question.description),
    required: question.isRequired,
    // 비운 칸은 0이 되어 서버가 거절해 null
    maxLength: question.type === 'text' && maxLength > 0 ? maxLength : null,
    options: toQuestionOptionsInput(question),
    sortOrder,
  }
}

// 포지션별 모집은 문항 묶음 순서가 포지션 순서, 통합 모집은 묶음 하나에 positionId null
// 문항별 점수는 항상 사용, 안 보내면 서버가 false로 저장
function toFormInput(
  values: PostingCreateValues,
  savedPositions: readonly SavedPosition[],
): PostingDraftInput {
  const isPositionRecruit = values.recruitType === 'position'

  return {
    profilePhotoRequired: values.requiresProfilePhoto,
    docScorePerQuestion: true,
    questions: values.questionSets.flatMap(({ questions }, setIndex) => {
      const positionId = isPositionRecruit ? (savedPositions[setIndex]?.id ?? null) : null
      return questions.map((question, sortOrder) =>
        toQuestionInput(question, sortOrder, positionId),
      )
    }),
  }
}

// 30분 칸 묶음을 시작·종료 시각 블록으로
function toTimeRanges(slotKeys: string[]): InterviewTimeRangeInput[] {
  return groupSlotKeysByDate(slotKeys).flatMap(({ date, slotKeys: dateSlotKeys }) =>
    getSlotBlocks(date, dateSlotKeys).flatMap(({ startIndex, length }) => {
      const startTime = TIMETABLE_SLOT_TIMES[startIndex]
      const lastSlotTime = TIMETABLE_SLOT_TIMES[startIndex + length - 1]
      return startTime && lastSlotTime
        ? [
            {
              positionId: null,
              date,
              startTime,
              endTime: getSlotEndTime(lastSlotTime, INTERVIEW_SLOT_MINUTES),
            },
          ]
        : []
    }),
  )
}

function toInterviewInput(values: PostingCreateValues): PostingDraftInput {
  return {
    interviewMinutes: toOptionalNumber(values.interviewDuration),
    breakMinutes: toOptionalNumber(values.interviewBreak),
    interviewTimeRanges: toTimeRanges(values.interviewSlots),
    maxApplicantsPerInterview: toOptionalNumber(values.interviewApplicantCount),
    maxParallelInterviews: toOptionalNumber(values.interviewRoomCount),
  }
}

// 한 번에 한 단계의 필드만 담아 나머지는 서버 값 유지
function toDraftStepInput(
  stepId: DraftStepId,
  values: PostingCreateValues,
  hasInterview: boolean,
  context: DraftInputContext,
): PostingDraftInput {
  switch (stepId) {
    case 'info':
      return toInfoInput(values, hasInterview, context.mainImageFileKey)
    case 'schedule':
      return toScheduleInput(values, hasInterview)
    case 'method':
      return toMethodInput(values, context.savedPositions)
    case 'form':
      return toFormInput(values, context.savedPositions)
    case 'interview':
      return toInterviewInput(values)
  }
}

type PublishedPostingInputContext = {
  mainImageFileKey?: string
  recruitTimeLock: RecruitTimeLock
}

// 게시된 공고 수정은 공고 정보·모집 일정만 반영
function toPublishedPostingInput(
  values: PostingCreateValues,
  hasInterview: boolean,
  { mainImageFileKey, recruitTimeLock }: PublishedPostingInputContext,
): PostingDraftInput {
  const scheduleInput = toScheduleInput(values, hasInterview)

  return {
    ...toInfoInput(values, hasInterview, mainImageFileKey),
    ...scheduleInput,
    recruitStartAt: recruitTimeLock.isStartLocked ? null : scheduleInput.recruitStartAt,
    recruitEndAt: recruitTimeLock.isEndLocked ? null : scheduleInput.recruitEndAt,
  }
}

export { MAIN_IMAGE_MAX_SIDE_PX, toDraftStepInput, toPublishedPostingInput, toTimeRanges }
export type { DraftInputContext, DraftStepId }
