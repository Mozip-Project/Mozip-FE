import type { PostingQuestion } from '@/features/posting/types'
import type { ApplicationAnswerValues } from '@/features/recruitment/schemas/applicationAnswerSchema'
import type { ApplicationInfoValues } from '@/features/recruitment/schemas/applicationInfoSchema'
import { toActivityTableContent } from '@/features/recruitment/utils/activityTable'
import type { AnswerInput, ApplicationInput, AttachmentInput } from '@/gql/graphql'
import { toSeoulDateTime } from '@/utils/date'
import { getSlotDate, getSlotTime } from '@/utils/timeSlot'
import { toWebUrl } from '@/utils/url'

type ApplicationInputSource = {
  info: Pick<ApplicationInfoValues, 'positionId' | 'department' | 'grade' | 'photoFileKey'>
  // 고른 포지션의 문항
  questions: readonly PostingQuestion[]
  answers: ApplicationAnswerValues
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
        content: toActivityTableContent(answers.activities[questionId] ?? [], [
          'name',
          ...question.activityFields,
        ]),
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

// 학과·학년·사진은 통째로 덮어써 빈 값도 null로
function toApplicationInput({
  info,
  questions,
  answers,
}: ApplicationInputSource): ApplicationInput {
  const availabilityQuestion = questions.find((question) => question.type === 'availability')
  const department = info.department.trim()

  return {
    positionId: info.positionId === '' ? null : info.positionId,
    department: department === '' ? null : department,
    grade: info.grade,
    profileImageFileKey: info.photoFileKey,
    answers: questions.flatMap((question) => toAnswerInput(question, answers) ?? []),
    availableTimes: availabilityQuestion
      ? (answers.availabilities[availabilityQuestion.id] ?? []).map((slot) =>
          toSeoulDateTime(getSlotDate(slot), getSlotTime(slot)),
        )
      : null,
  }
}

export { toApplicationInput }
