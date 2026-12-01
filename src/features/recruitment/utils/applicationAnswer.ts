import type { PostingQuestion } from '@/features/posting/types'
import type {
  ApplicationAnswerValues,
  FileAnswer,
  FileAnswerFile,
} from '@/features/recruitment/schemas/applicationAnswerSchema'
import { getTextLength } from '@/utils/text'
import { toWebUrl } from '@/utils/url'

type FileAnswerRule = { acceptsFile: boolean; acceptsLink: boolean }

function isTextAnswerOverLimit(text: string, maxLength: number) {
  return getTextLength(text) > maxLength
}

// 올리는 중·올리지 못한 파일, 잘못된 주소는 답변으로 세지 않음
function hasValidFileAnswer(
  { files, links }: FileAnswer,
  { acceptsFile, acceptsLink }: FileAnswerRule,
) {
  const hasValidFile = acceptsFile && files.some(({ status }) => status === 'uploaded')
  const hasValidLink = acceptsLink && links.some(({ url }) => toWebUrl(url) !== null)

  return hasValidFile || hasValidLink
}

// 초과 입력은 허용하고 숫자만 강조해 스키마 오류 문구 없이 제출 버튼 비활성에만 사용(Figma 주석)
function hasOverLimitTextAnswer(
  questions: readonly PostingQuestion[],
  values: ApplicationAnswerValues,
) {
  return questions.some(
    (question) =>
      question.type === 'text' &&
      isTextAnswerOverLimit(values.texts[question.id] ?? '', question.maxLength),
  )
}

// 올리는 중인 파일은 저장 입력에서 빠져 끝나기 전 제출 방지
function hasUploadingFile(questions: readonly PostingQuestion[], values: ApplicationAnswerValues) {
  return questions.some(
    (question) =>
      question.type === 'file' &&
      (values.files[question.id]?.files ?? []).some(({ status }) => status === 'uploading'),
  )
}

// 같은 id 파일만 교체, 그 사이 삭제했으면 null
function replaceAnswerFile(answer: FileAnswer, file: FileAnswerFile): FileAnswer | null {
  if (!answer.files.some(({ id }) => id === file.id)) {
    return null
  }
  return { ...answer, files: answer.files.map((item) => (item.id === file.id ? file : item)) }
}

export {
  hasOverLimitTextAnswer,
  hasUploadingFile,
  hasValidFileAnswer,
  isTextAnswerOverLimit,
  replaceAnswerFile,
}
