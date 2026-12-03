import type { PostingPosition, PostingQuestion } from '@/features/posting/types'
import {
  createEmptyActivityAnswer,
  createEmptyApplicationAnswers,
  type ActivityAnswer,
  type ApplicationAnswerValues,
  type FileAnswerFile,
  type FileAnswerLink,
} from '@/features/recruitment/schemas/applicationAnswerSchema'
import type { ApplicationInfoValues } from '@/features/recruitment/schemas/applicationInfoSchema'
import { parseActivityTableContent } from '@/features/recruitment/utils/activityTable'
import type { PostingMyApplicationsQuery } from '@/gql/graphql'
import { getSeoulIsoDate, getSeoulTime } from '@/utils/date'
import { toSlotKey } from '@/utils/timeSlot'

type MyApplicationResponse = PostingMyApplicationsQuery['myApplications']['applications'][number]
type AnswerResponse = MyApplicationResponse['answers'][number]
type AvailabilityQuestion = Extract<PostingQuestion, { type: 'availability' }>
type ActivityQuestion = Extract<PostingQuestion, { type: 'activity' }>

type ApplicationFormInitialValues = {
  // 사진 키는 마이페이지 사진과 함께 gate에서 정함
  info: Omit<ApplicationInfoValues, 'photo' | 'photoFileKey'>
  answers: ApplicationAnswerValues
}

type ApplicationFormInitialValuesSource = {
  // null은 포지션 없는 모집
  positions: readonly PostingPosition[] | null
  // 포지션 없는 모집의 문항
  questions: readonly PostingQuestion[]
  savedDraft: MyApplicationResponse | null
}

// 제출 전 지원서 중 가장 최근에 저장한 것
function getLatestDraft(myApplications: readonly MyApplicationResponse[]) {
  const drafts = myApplications.filter((application) => application.submittedAt === null)
  drafts.sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
  return drafts[0] ?? null
}

function toActivityAnswers(
  content: string | null,
  { activityFields }: ActivityQuestion,
): ActivityAnswer[] | null {
  const rows = parseActivityTableContent(content, ['name', ...activityFields])
  if (rows.length === 0) {
    return null
  }
  return rows.map((row) => ({ ...createEmptyActivityAnswer(), ...row }))
}

// 키가 없으면 다시 저장할 수 없어 업로드 실패로 표시
function toRestoredFile({
  fileKey,
  fileName,
  size,
}: AnswerResponse['attachments'][number]): FileAnswerFile {
  const file = { id: crypto.randomUUID(), name: fileName ?? '첨부 파일', size }

  return fileKey ? { ...file, status: 'uploaded', fileKey } : { ...file, status: 'uploadFailed' }
}

function toUploadedFiles(attachments: AnswerResponse['attachments']): FileAnswerFile[] {
  return attachments.flatMap((attachment) =>
    attachment.type === 'FILE' ? [toRestoredFile(attachment)] : [],
  )
}

function toFileLinks(attachments: AnswerResponse['attachments']): FileAnswerLink[] {
  return attachments.flatMap(({ type, url }) =>
    type === 'LINK' ? [{ id: crypto.randomUUID(), url }] : [],
  )
}

function fillAnswer(
  answers: ApplicationAnswerValues,
  question: PostingQuestion,
  answer: AnswerResponse,
) {
  switch (question.type) {
    case 'text':
      answers.texts[question.id] = answer.content ?? ''
      break
    case 'activity': {
      const activities = toActivityAnswers(answer.content, question)
      if (activities) {
        answers.activities[question.id] = activities
      }
      break
    }
    case 'file':
      answers.files[question.id] = {
        files: toUploadedFiles(answer.attachments),
        links: toFileLinks(answer.attachments),
      }
      break
    // 면접 가능 시간은 답변이 아니라 availableTimes로 옴
    case 'availability':
      break
  }
}

// 서버 시각을 한국 시각 칸 키로
function toSeoulSlot(dateTime: string) {
  const date = new Date(dateTime)
  return toSlotKey(getSeoulIsoDate(date), getSeoulTime(date))
}

// 임시 저장한 지원서가 있으면 그 답변으로, 없으면 빈 답변으로 폼 시작값 생성
function toApplicationFormInitialValues({
  positions,
  questions,
  savedDraft,
}: ApplicationFormInitialValuesSource): ApplicationFormInitialValues {
  const allQuestions = positions ? positions.flatMap((position) => position.questions) : questions
  const answers = createEmptyApplicationAnswers(allQuestions)

  if (!savedDraft) {
    return {
      info: { positionId: '', department: '', grade: null },
      answers,
    }
  }

  // 공통 문항은 포지션마다 같은 id라 어느 포지션 문항이든 같은 답변 칸
  const questionById = new Map(allQuestions.map((question) => [question.id, question]))
  for (const answer of savedDraft.answers) {
    const question = questionById.get(answer.question.id)
    if (question) {
      fillAnswer(answers, question, answer)
    }
  }

  const draftPosition = positions?.find(
    (position) => position.id === savedDraft.position?.id && position.appliedAt === null,
  )
  const draftQuestions = positions ? (draftPosition?.questions ?? []) : questions
  const availabilityQuestion = draftQuestions.find(
    (question): question is AvailabilityQuestion => question.type === 'availability',
  )

  if (availabilityQuestion) {
    // 저장 뒤 운영진이 닫은 칸은 제외
    const openSlots = new Set(availabilityQuestion.interviewSlots)
    answers.availabilities[availabilityQuestion.id] = savedDraft.availableTimes
      .map(toSeoulSlot)
      .filter((slot) => openSlots.has(slot))
  }

  return {
    info: {
      positionId: draftPosition?.id ?? '',
      department: savedDraft.department ?? '',
      grade: savedDraft.grade,
    },
    answers,
  }
}

export { getLatestDraft, toApplicationFormInitialValues }
export type { MyApplicationResponse }
