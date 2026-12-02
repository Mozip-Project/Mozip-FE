import { z } from 'zod'
import {
  useDocEvaluationApplicationDetailQuery,
  usePostingQuestionsQuery,
} from '@/features/recruitment/api/organizer/queries'
import {
  type QuestionCard,
  type ScoreQuestion,
  APPLICATION_NOT_FOUND_CODE,
  GRADE_LABEL,
} from '@/features/recruitment/types'
import {
  getNumberedQuestions,
  toQuestionCard,
} from '@/features/recruitment/utils/submittedAnswerCard'
import type { DocEvaluationApplicationDetailQuery, PostingQuestionsQuery } from '@/gql/graphql'
import { ApiError } from '@/lib/apiError'
import { formatSeoulDateTime } from '@/utils/date'
import { formatPhoneNumber } from '@/utils/phone'

type ApplicationDetail = DocEvaluationApplicationDetailQuery['application']
type DetailAnswer = ApplicationDetail['answers'][number]
type PostingQuestion = PostingQuestionsQuery['posting']['questions'][number]

// 제출 시점 프로필(JSON), 학교는 미인증이면 null, 이메일은 12/2 이후 제출한 지원서부터
const PROFILE_SNAPSHOT_SCHEMA = z.object({
  phone: z.string().nullish(),
  school: z.string().nullish(),
  schoolEmail: z.string().nullish(),
  email: z.string().nullish(),
})

// 모양이 다르면 프로필 칸만 비우고 지원서는 그대로 표시
function toApplicantProfile(profileSnapshot: unknown) {
  const result = PROFILE_SNAPSHOT_SCHEMA.safeParse(profileSnapshot)
  const { phone, school, schoolEmail, email } = result.success ? result.data : {}

  return {
    school: school ?? null,
    phone: phone ? formatPhoneNumber(phone) : null,
    // 서비스 이메일은 인증 메일, 메일 외 방식으로 인증했을 때만 연락용 이메일
    email: schoolEmail || email || null,
  }
}

function toAffiliation(
  school: string | null,
  { department, grade }: Pick<ApplicationDetail, 'department' | 'grade'>,
) {
  const affiliation = [school, department, grade && GRADE_LABEL[grade]].filter(Boolean).join(' ')
  return affiliation || null
}

function sortAnswers(answers: readonly DetailAnswer[]) {
  return [...answers].sort((a, b) => a.question.sortOrder - b.question.sortOrder)
}

// 비운 문항은 answers에 없어 공고 문항 기준으로 카드 구성, 답이 없으면 미응답 카드
function toQuestionCards(
  numberedQuestions: readonly PostingQuestion[],
  answers: readonly DetailAnswer[],
) {
  const answerByQuestionId = new Map(answers.map((answer) => [answer.question.id, answer]))

  return numberedQuestions.flatMap((question, index): QuestionCard[] => {
    const card = toQuestionCard({
      id: question.id,
      number: index + 1,
      question,
      answer: answerByQuestionId.get(question.id),
    })

    return card ? [card] : []
  })
}

function toDocumentEvaluationApplication(
  application: ApplicationDetail,
  postingQuestions: readonly PostingQuestion[],
) {
  const numberedQuestions = getNumberedQuestions(postingQuestions, application.position?.id ?? null)
  const questionNumbers = new Map(numberedQuestions.map(({ id }, index) => [id, index + 1]))
  const { school, phone, email } = toApplicantProfile(application.profileSnapshot)

  return {
    name: application.user.name,
    positionName: application.position?.name ?? null,
    photoUrl: application.profileImageUrl,
    affiliation: toAffiliation(school, application),
    phone,
    email,
    questionCards: toQuestionCards(numberedQuestions, application.answers),
    // 문항별 점수는 답한 문항만, 번호는 카드와 같음
    scoreQuestions: sortAnswers(application.answers).flatMap(({ question }): ScoreQuestion[] => {
      const number = questionNumbers.get(question.id)
      return number === undefined ? [] : [{ id: question.id, number, label: question.title }]
    }),
    availableSlots: application.availableTimes.map(formatSeoulDateTime),
  }
}

// 지원서 영역과 평가 패널이 같은 조회 결과 사용, 문항 번호까지 매길 수 있을 때 함께 표시
function useDocumentEvaluationApplication(postingId: string, applicationId: string) {
  const detailQuery = useDocEvaluationApplicationDetailQuery(postingId, applicationId)
  const questionsQuery = usePostingQuestionsQuery(postingId)
  const isNotFound =
    detailQuery.error instanceof ApiError && detailQuery.error.code === APPLICATION_NOT_FOUND_CODE

  return {
    application:
      detailQuery.data &&
      questionsQuery.data &&
      toDocumentEvaluationApplication(detailQuery.data, questionsQuery.data),
    isError: detailQuery.isError || questionsQuery.isError,
    isNotFound,
  }
}

export { useDocumentEvaluationApplication }
