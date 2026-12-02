import { describe, expect, it } from 'vitest'
import type {
  ApplicantOpinionsQuery,
  OpinionEvaluatorsQuery,
  PostingQuestionsQuery,
} from '@/gql/graphql'
import {
  toDocumentResult,
  toEvaluatorOpinions,
  toOpinionQuestions,
} from './applicantOpinionsResponse'

type DocEvaluation = ApplicantOpinionsQuery['docEvaluations'][number]
type PostingQuestion = PostingQuestionsQuery['posting']['questions'][number]

function createQuestion(
  id: string,
  sortOrder: number,
  overrides: Partial<PostingQuestion> = {},
): PostingQuestion {
  return {
    id,
    type: 'TEXT',
    title: `문항 ${id}`,
    description: null,
    required: true,
    maxLength: 300,
    sortOrder,
    position: null,
    options: null,
    ...overrides,
  }
}

function createEvaluation(memberId: string, overrides: Partial<DocEvaluation> = {}): DocEvaluation {
  return {
    id: `evaluation-${memberId}`,
    status: 'SAVED',
    opinion: 'PASS',
    memo: null,
    submittedAt: '2026-10-14T21:30:00+09:00',
    member: { id: memberId },
    scores: [
      { question: { id: 'q1' }, score: 4 },
      { question: { id: 'q3' }, score: 3 },
    ],
    ...overrides,
  }
}

function createApplication(docEvaluations: DocEvaluation[]): ApplicantOpinionsQuery {
  return {
    application: {
      id: 'application-1',
      user: { name: '지원자' },
      position: { id: 'design', name: '디자인' },
      profileImageUrl: null,
      posting: { id: 'posting-1', organization: { id: 'organization-1' } },
    },
    docEvaluations,
  }
}

// q2는 점수를 받지 않은 문항, q4는 다른 포지션 문항
const POSTING_QUESTIONS = [
  createQuestion('q3', 3),
  createQuestion('q1', 1),
  createQuestion('q2', 2),
  createQuestion('q4', 0, { position: { id: 'dev' } }),
]

const MEMBERS: OpinionEvaluatorsQuery['members'] = [
  { id: 'member-1', user: { name: '운영진1' }, team: { name: '기획' } },
  { id: 'member-2', user: { name: '운영진2' }, team: null },
  { id: 'member-3', user: { name: '운영진3' }, team: { name: '개발' } },
]

describe('toOpinionQuestions', () => {
  it('평가에서 점수를 준 문항만, 번호는 지원서 탭과 같음', () => {
    const application = createApplication([createEvaluation('member-1')])

    expect(toOpinionQuestions(application, POSTING_QUESTIONS)).toEqual([
      { id: 'q1', number: 1, title: '문항 q1' },
      { id: 'q3', number: 3, title: '문항 q3' },
    ])
  })

  it('작성 중(DRAFT) 평가의 점수 문항은 빼고 계산', () => {
    const application = createApplication([
      createEvaluation('member-1', {
        status: 'DRAFT',
        scores: [{ question: { id: 'q2' }, score: 5 }],
      }),
    ])

    expect(toOpinionQuestions(application, POSTING_QUESTIONS)).toEqual([])
  })
})

describe('toEvaluatorOpinions', () => {
  const questions = [
    { id: 'q1', number: 1, title: '문항 q1' },
    { id: 'q3', number: 3, title: '문항 q3' },
  ]

  it('운영진 순서대로, 평가 완료면 문항 순서 점수와 평균', () => {
    const application = createApplication([
      createEvaluation('member-1', { opinion: 'HOLD', memo: '메모' }),
    ])

    expect(toEvaluatorOpinions(application, MEMBERS, questions)[0]).toEqual({
      id: 'member-1',
      name: '운영진1',
      teamName: '기획',
      evaluation: {
        scores: [4, 3],
        averageScore: 3.5,
        opinion: 'hold',
        memo: '메모',
        evaluatedAt: '2026-10-14T21:30:00+09:00',
      },
    })
  })

  it('평가가 없거나 작성 중이면 평가 전', () => {
    const application = createApplication([
      createEvaluation('member-2', { status: 'DRAFT', opinion: null }),
    ])

    const evaluators = toEvaluatorOpinions(application, MEMBERS, questions)

    expect(evaluators.map(({ evaluation }) => evaluation)).toEqual([null, null, null])
    expect(evaluators[1]?.teamName).toBeNull()
  })

  it('점수를 쓰지 않는 공고는 평균 null, 빠진 문항 점수는 null', () => {
    const application = createApplication([
      createEvaluation('member-1', { scores: [{ question: { id: 'q3' }, score: 2 }] }),
      createEvaluation('member-3', { scores: [] }),
    ])

    const [first, , third] = toEvaluatorOpinions(application, MEMBERS, questions)

    expect(first?.evaluation).toMatchObject({ scores: [null, 2], averageScore: 2 })
    expect(third?.evaluation).toMatchObject({ scores: [null, null], averageScore: null })
  })
})

describe('toDocumentResult', () => {
  it('아직 고르지 않은 결과는 null', () => {
    expect(toDocumentResult('PASS')).toBe('pass')
    expect(toDocumentResult('PENDING')).toBeNull()
  })
})
