import type {
  DocumentResult,
  EvaluatorEvaluation,
  EvaluatorOpinion,
  OpinionQuestion,
} from '@/features/recruitment/types/documentResult'
import type {
  ApplicantOpinionsQuery,
  DocResult,
  Opinion,
  OpinionEvaluatorsQuery,
  PostingQuestionsQuery,
} from '@/gql/graphql'
import { getNumberedQuestions } from './applicationAnswerCard'

type OpinionsApplication = ApplicantOpinionsQuery['application']
type DocEvaluation = OpinionsApplication['docEvaluations'][number]
type EvaluatorMember = OpinionEvaluatorsQuery['members'][number]
type PostingQuestion = PostingQuestionsQuery['posting']['questions'][number]

const OPINION = {
  PASS: 'pass',
  HOLD: 'hold',
  FAIL: 'fail',
} satisfies Record<Opinion, DocumentResult>

// 아직 고르지 않음(PENDING)은 null
const DOC_RESULT = {
  PASS: 'pass',
  HOLD: 'hold',
  FAIL: 'fail',
  PENDING: null,
} satisfies Record<DocResult, DocumentResult | null>

function roundToTenth(value: number) {
  return Math.round(value * 10) / 10
}

function toDocumentResult(docResult: DocResult) {
  return DOC_RESULT[docResult]
}

function isSavedEvaluation(evaluation: DocEvaluation) {
  return evaluation.status === 'SAVED' && evaluation.opinion !== null
}

// 평가를 마친 운영진이 점수를 준 문항만, 번호는 지원서 탭과 같음
function toOpinionQuestions(
  application: OpinionsApplication,
  postingQuestions: readonly PostingQuestion[],
): OpinionQuestion[] {
  const scoredQuestionIds = new Set(
    application.docEvaluations
      .filter(isSavedEvaluation)
      .flatMap(({ scores }) => scores.map(({ question }) => question.id)),
  )
  const numberedQuestions = getNumberedQuestions(postingQuestions, application.position?.id ?? null)

  return numberedQuestions.flatMap(({ id, title }, index) =>
    scoredQuestionIds.has(id) ? [{ id, number: index + 1, title }] : [],
  )
}

function toEvaluation(
  { opinion, memo, submittedAt, scores }: DocEvaluation,
  questions: readonly OpinionQuestion[],
): EvaluatorEvaluation | null {
  if (!opinion) {
    return null
  }

  const scoreByQuestionId = new Map(scores.map(({ question, score }) => [question.id, score]))
  const questionScores = questions.map(({ id }) => scoreByQuestionId.get(id) ?? null)
  const givenScores = questionScores.filter((score) => score !== null)
  const averageScore =
    givenScores.length === 0
      ? null
      : roundToTenth(givenScores.reduce((sum, score) => sum + score, 0) / givenScores.length)

  return {
    scores: questionScores,
    averageScore,
    opinion: OPINION[opinion],
    memo,
    evaluatedAt: submittedAt,
  }
}

// 단체 운영진 순서대로, 평가가 없거나 작성 중(DRAFT)이면 평가 전
function toEvaluatorOpinions(
  application: OpinionsApplication,
  members: readonly EvaluatorMember[],
  questions: readonly OpinionQuestion[],
): EvaluatorOpinion[] {
  const savedByMemberId = new Map(
    application.docEvaluations
      .filter(isSavedEvaluation)
      .map((evaluation) => [evaluation.member.id, evaluation]),
  )

  return members.map(({ id, user, team }) => {
    const saved = savedByMemberId.get(id)
    return {
      id,
      name: user.name,
      teamName: team?.name ?? null,
      evaluation: saved ? toEvaluation(saved, questions) : null,
    }
  })
}

export { toDocumentResult, toEvaluatorOpinions, toOpinionQuestions }
