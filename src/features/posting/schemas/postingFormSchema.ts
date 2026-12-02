import { z } from 'zod'

const QUESTION_TYPES = ['text', 'activity', 'file'] as const
const FILE_TYPES = ['pdf', 'image', 'ppt', 'mp4'] as const
const ACTIVITY_FIELDS = ['period', 'role', 'achievement'] as const

// 서버 저장 제한과 같은 글자 수
const QUESTION_MAX_LENGTH = {
  title: 200,
  description: 500,
} as const

const postingQuestionSchema = z.object({
  id: z.string(),
  type: z.enum(QUESTION_TYPES),
  title: z.string(),
  description: z.string(),
  maxLength: z.string(),
  isRequired: z.boolean(),
  acceptsFile: z.boolean(),
  acceptsLink: z.boolean(),
  fileTypes: z.array(z.enum(FILE_TYPES)),
  activityFields: z.array(z.enum(ACTIVITY_FIELDS)),
  maxActivityCount: z.number(),
})

const postingFormSchema = z.object({
  requiresProfilePhoto: z.boolean(),
  questionSets: z.array(z.object({ questions: z.array(postingQuestionSchema) })),
})

type PostingQuestion = z.infer<typeof postingQuestionSchema>
type PostingQuestionType = (typeof QUESTION_TYPES)[number]
type PostingFileType = (typeof FILE_TYPES)[number]
type PostingQuestionActivityField = (typeof ACTIVITY_FIELDS)[number]
type PostingFormValues = z.infer<typeof postingFormSchema>
type PostingQuestionSet = PostingFormValues['questionSets'][number]

const EMPTY_POSTING_FORM = {
  requiresProfilePhoto: true,
  questionSets: [],
} satisfies PostingFormValues

type QuestionIssueField = 'title' | 'maxLength' | 'acceptsFile' | 'fileTypes'

// 단계 검사와 설정 패널 안내 공용
function getQuestionIssues(question: PostingQuestion) {
  const issues: Partial<Record<QuestionIssueField, string>> = {}

  if (!question.title.trim()) {
    issues.title = '질문을 입력해 주세요'
  }
  if (question.type === 'text' && !(Number(question.maxLength) > 0)) {
    issues.maxLength = '최대 글자 수를 입력해 주세요'
  }
  if (question.type === 'file' && !question.acceptsFile && !question.acceptsLink) {
    issues.acceptsFile = '받는 방식을 선택해 주세요'
  }
  if (question.type === 'file' && question.acceptsFile && question.fileTypes.length === 0) {
    issues.fileTypes = '허용 파일 방식을 선택해 주세요'
  }
  return issues
}

function hasQuestionIssue(question: PostingQuestion) {
  return Object.keys(getQuestionIssues(question)).length > 0
}

// 탭 순서, 탭 안 문항 순서로 첫 빈 문항
function findFirstQuestionWithIssue(questionSets: readonly PostingQuestionSet[]) {
  for (const [setIndex, { questions }] of questionSets.entries()) {
    const question = questions.find(hasQuestionIssue)
    if (question) {
      return { setIndex, questionId: question.id }
    }
  }
  return null
}

const requiredPostingFormSchema = postingFormSchema.superRefine(({ questionSets }, context) => {
  questionSets.forEach(({ questions }, setIndex) => {
    questions.forEach((question, questionIndex) => {
      const path = ['questionSets', setIndex, 'questions', questionIndex]

      for (const [field, message] of Object.entries(getQuestionIssues(question))) {
        context.addIssue({ code: 'custom', path: [...path, field], message })
      }
    })
  })
})

export {
  ACTIVITY_FIELDS,
  EMPTY_POSTING_FORM,
  FILE_TYPES,
  findFirstQuestionWithIssue,
  getQuestionIssues,
  hasQuestionIssue,
  QUESTION_MAX_LENGTH,
  QUESTION_TYPES,
  requiredPostingFormSchema as postingFormSchema,
}
export type {
  PostingQuestionActivityField,
  PostingFileType,
  PostingFormValues,
  PostingQuestion,
  PostingQuestionSet,
  PostingQuestionType,
}
