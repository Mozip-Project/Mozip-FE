import { type PostingQuestionActivityField, type PostingQuestion } from '@/features/posting/types'
import type {
  ActivityAnswer,
  ApplicationAnswerValues,
} from '@/features/recruitment/schemas/applicationAnswerSchema'
import type { AnswerInput, ApplicationInput, AttachmentInput } from '@/gql/graphql'
import { toSeoulDateTime } from '@/utils/date'
import { getSlotDate, getSlotTime } from '@/utils/timeSlot'
import { toWebUrl } from '@/utils/url'

type ApplicationInputSource = {
  // 포지션 없는 모집이거나 아직 고르지 않았으면 빈 문자열
  positionId: string
  // 고른 포지션의 문항
  questions: readonly PostingQuestion[]
  answers: ApplicationAnswerValues
}

// TODO: 서버에 활동 경험 문항 유형이 생기면 답변 형식 맞춤, 지금은 활동명과 켠 항목만 담은 배열
function toActivityContent(
  entries: readonly ActivityAnswer[],
  fields: readonly PostingQuestionActivityField[],
) {
  const rows = entries
    .map((entry) => ({
      name: entry.name,
      ...Object.fromEntries(fields.map((field) => [field, entry[field]])),
    }))
    .filter((row) => Object.values(row).some((value) => value.trim() !== ''))

  return rows.length > 0 ? JSON.stringify(rows) : null
}

function toAnswerInput(
  question: PostingQuestion,
  answers: ApplicationAnswerValues,
): AnswerInput | null {
  const questionId = question.id

  switch (question.type) {
    case 'text': {
      const text = answers.texts[questionId] ?? ''
      return { questionId, content: text === '' ? null : text }
    }
    case 'activity':
      return {
        questionId,
        content: toActivityContent(answers.activities[questionId] ?? [], question.activityFields),
      }
    case 'file': {
      const { files, links } = answers.files[questionId] ?? { files: [], links: [] }
      // 올리는 중·올리지 못한 파일은 빼고, 다 올라가면 다음 자동 저장에 포함
      const uploadedFiles = files.flatMap((file): AttachmentInput[] =>
        file.status === 'uploaded'
          ? [{ type: 'FILE', url: file.fileKey, fileName: file.name }]
          : [],
      )
      const webLinks = links.flatMap(({ url }): AttachmentInput[] => {
        const webUrl = toWebUrl(url)
        return webUrl ? [{ type: 'LINK', url: webUrl }] : []
      })
      return { questionId, attachments: [...uploadedFiles, ...webLinks] }
    }
    // 면접 가능 시간은 답변이 아니라 availableTimes로 보냄
    case 'availability':
      return null
  }
}

function toApplicationInput({
  positionId,
  questions,
  answers,
}: ApplicationInputSource): ApplicationInput {
  const availabilityQuestion = questions.find((question) => question.type === 'availability')

  return {
    positionId: positionId === '' ? null : positionId,
    answers: questions.flatMap((question) => toAnswerInput(question, answers) ?? []),
    availableTimes: availabilityQuestion
      ? (answers.availabilities[availabilityQuestion.id] ?? []).map((slot) =>
          toSeoulDateTime(getSlotDate(slot), getSlotTime(slot)),
        )
      : null,
  }
}

export { toApplicationInput }
