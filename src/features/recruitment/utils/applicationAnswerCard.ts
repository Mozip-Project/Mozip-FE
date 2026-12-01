import type { ActivityColumn, FileLinkAttachment, QuestionCard } from '@/features/recruitment/types'
import { parseActivityContent } from '@/features/recruitment/utils/applicationDraft'
import { DEFAULT_TEXT_MAX_LENGTH } from '@/features/recruitment/utils/applicationFormPosting'
import type { ActivityField, AttachmentType, QuestionType } from '@/gql/graphql'
import { formatFileSize } from '@/utils/file'

type AnswerAttachment = {
  id: string
  type: AttachmentType
  url: string
  fileName?: string | null
  // 운영진 평가 화면 응답에는 아직 없음
  size?: number | null
}

type CardQuestion = {
  type: QuestionType
  title: string
  description?: string | null
  required: boolean
  maxLength?: number | null
  options?: { activityFields?: readonly ActivityField[] | null } | null
}

// 비운 문항은 답변 없이 전달
type CardAnswer = {
  content?: string | null
  attachments: readonly AnswerAttachment[]
}

type QuestionCardSource = {
  id: string
  number: number
  question: CardQuestion
  answer: CardAnswer | undefined
}

// 문항에서 켠 항목만 열로, 순서는 표 기준
const ACTIVITY_COLUMN_ORDER: readonly ActivityField[] = ['NAME', 'PERIOD', 'ROLE', 'ACHIEVEMENT']

const ACTIVITY_COLUMN = {
  NAME: 'name',
  PERIOD: 'period',
  ROLE: 'role',
  ACHIEVEMENT: 'achievement',
} satisfies Record<ActivityField, ActivityColumn>

// 크기가 없는 응답은 확장자 표시
function toAttachment({ id, type, url, fileName, size }: AnswerAttachment): FileLinkAttachment {
  switch (type) {
    case 'FILE': {
      const extension = fileName?.includes('.') ? fileName.split('.').at(-1) : undefined
      return {
        id,
        type: 'file',
        name: fileName ?? '첨부 파일',
        meta: size != null ? formatFileSize(size) : (extension?.toUpperCase() ?? '파일'),
        href: url,
      }
    }
    case 'LINK':
      return {
        id,
        type: 'link',
        name: url.replace(/^https?:\/\//, ''),
        meta: '외부 링크',
        href: url,
      }
  }
}

// 설정이 없으면 모든 항목
function toActivityColumns(activityFields: readonly ActivityField[] | null | undefined) {
  return ACTIVITY_COLUMN_ORDER.filter(
    (field) => !activityFields || activityFields.includes(field),
  ).map((field) => ACTIVITY_COLUMN[field])
}

// 화면에 없는 문항 유형은 null
function toQuestionCard({ id, number, question, answer }: QuestionCardSource): QuestionCard | null {
  const header = {
    number,
    title: question.title,
    required: question.required,
    description: question.description ?? null,
  }

  switch (question.type) {
    case 'TEXT':
      return {
        type: 'text',
        id,
        header,
        answer: answer?.content ?? '',
        maxLength: question.maxLength ?? DEFAULT_TEXT_MAX_LENGTH,
      }
    case 'ACTIVITY':
      return {
        type: 'activity',
        id,
        header,
        columns: toActivityColumns(question.options?.activityFields),
        activities: parseActivityContent(answer?.content ?? null),
      }
    case 'FILE_LINK':
      return {
        type: 'fileLink',
        id,
        header,
        attachments: (answer?.attachments ?? []).map(toAttachment),
      }
    // 공고 작성 명세에서 빠진 유형, 지원서 작성 화면도 미지원
    case 'SINGLE_CHOICE':
    case 'MULTI_CHOICE':
    case 'TABLE':
      return null
  }
}

type NumberingQuestion = {
  type: QuestionType
  sortOrder: number
  position: { id: string } | null
}

// 공통·지원 포지션 문항 중 카드로 보이는 유형만 순서대로 번호
function getNumberedQuestions<TQuestion extends NumberingQuestion>(
  postingQuestions: readonly TQuestion[],
  positionId: string | null,
) {
  return postingQuestions
    .filter(({ type }) => type === 'TEXT' || type === 'ACTIVITY' || type === 'FILE_LINK')
    .filter(({ position }) => position === null || position.id === positionId)
    .sort((a, b) => a.sortOrder - b.sortOrder)
}

export { getNumberedQuestions, toQuestionCard }
