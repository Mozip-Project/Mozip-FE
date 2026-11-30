import type { ApplicantOpinions, EvaluatorOpinion } from '@/features/recruitment/types'

// TODO: 운영진 의견 조회 API 연결 후 삭제
const KIM: EvaluatorOpinion = {
  id: 'member-1',
  name: '김하준',
  teamName: '디자인팀',
  evaluation: {
    scores: [4, 3, 4, 3, 4],
    averageScore: 3.6,
    opinion: 'pass',
    memo: '포트폴리오 완성도가 높고, 사용자 리서치 경험이 구체적이에요. 프로젝트마다 본인이 맡은 역할과 결과를 분명하게 설명했어요.',
    evaluatedAt: '2026-10-14T21:30:00+09:00',
  },
}

const PARK: EvaluatorOpinion = {
  id: 'member-2',
  name: '박지우',
  teamName: '디자인팀',
  evaluation: {
    scores: [3, 3, 3, 3, 3],
    averageScore: 3,
    opinion: 'hold',
    memo: null,
    evaluatedAt: '2026-10-14T20:12:00+09:00',
  },
}

const LEE: EvaluatorOpinion = {
  id: 'member-3',
  name: '이도현',
  teamName: '기획팀',
  evaluation: {
    scores: [3, 2, 4, 3, 3],
    averageScore: 3,
    opinion: 'hold',
    memo: '협업 경험이 조금 약해요. 팀 프로젝트에서 본인 역할 설명이 짧아서 면접에서 갈등을 해결한 사례를 확인하면 좋겠어요.',
    evaluatedAt: '2026-10-13T23:48:00+09:00',
  },
}

const APPLICANT_OPINIONS_SAMPLE: ApplicantOpinions = {
  applicantId: '10',
  name: '한결',
  positionName: '개발',
  rank: 4,
  applicantCount: 48,
  totalCount: 48,
  averageScore: 3.2,
  result: 'hold',
  questions: [
    { id: 'q1', number: 1, title: '지원 동기' },
    { id: 'q2', number: 2, title: '협업 경험' },
    { id: 'q3', number: 3, title: '포트폴리오' },
    { id: 'q4', number: 4, title: '성장 목표' },
    { id: 'q5', number: 5, title: '활동 계획' },
  ],
  evaluators: [KIM, PARK, LEE],
  order: 4,
  previousApplicant: { applicantId: '9', page: 1 },
  nextApplicant: { applicantId: '11', page: 1 },
}

const MANY_QUESTION_TITLES = [
  '지원 동기',
  '협업 경험',
  '포트폴리오',
  '성장 목표',
  '활동 계획',
  '문제 해결',
  '리더십',
  '일정 관리',
  '소통 방식',
  '하고 싶은 말',
]

const MANY_QUESTION_SCORES = [
  { scores: [4, 3, 4, 3, 4, 4, 4, 3, 5, 4], averageScore: 3.8 },
  { scores: [3, 3, 3, 3, 3, 3, 2, 3, 3, 3], averageScore: 2.9 },
  { scores: [3, 2, 4, 3, 3, 3, 3, 2, 4, 3], averageScore: 3 },
]

// 문항이 많아 문항 열이 가로 스크롤되는 경우
const MANY_QUESTIONS_SAMPLE: ApplicantOpinions = {
  ...APPLICANT_OPINIONS_SAMPLE,
  applicantId: '11',
  questions: MANY_QUESTION_TITLES.map((title, index) => ({
    id: `q${index + 1}`,
    number: index + 1,
    title,
  })),
  evaluators: [KIM, PARK, LEE].map((evaluator, index) => ({
    ...evaluator,
    evaluation: evaluator.evaluation && {
      ...evaluator.evaluation,
      ...MANY_QUESTION_SCORES[index],
    },
  })),
  order: 5,
  previousApplicant: { applicantId: '10', page: 1 },
  nextApplicant: { applicantId: '12', page: 1 },
}

// 평가하지 않은 운영진이 있어 순위가 없고 결과는 보류로 고정
const PENDING_EVALUATION_SAMPLE: ApplicantOpinions = {
  ...APPLICANT_OPINIONS_SAMPLE,
  applicantId: '12',
  rank: null,
  averageScore: 3.3,
  evaluators: [KIM, { ...PARK, evaluation: null }, LEE],
  order: 6,
  previousApplicant: { applicantId: '11', page: 1 },
  nextApplicant: { applicantId: '13', page: 1 },
}

// 평가한 운영진이 없어 점수·평균이 모두 –
const NO_EVALUATION_SAMPLE: ApplicantOpinions = {
  ...PENDING_EVALUATION_SAMPLE,
  applicantId: '13',
  averageScore: null,
  evaluators: [KIM, PARK, LEE].map((evaluator) => ({ ...evaluator, evaluation: null })),
  order: 7,
  previousApplicant: { applicantId: '12', page: 1 },
  nextApplicant: { applicantId: '14', page: 1 },
}

// 결과 확정 후 배지는 결과를 확정한 공고에서 확인
const CONFIRMED_PASS_SAMPLE: ApplicantOpinions = {
  ...APPLICANT_OPINIONS_SAMPLE,
  applicantId: '14',
  result: 'pass',
  previousApplicant: { applicantId: '13', page: 1 },
  nextApplicant: { applicantId: '15', page: 1 },
}

const CONFIRMED_FAIL_SAMPLE: ApplicantOpinions = {
  ...CONFIRMED_PASS_SAMPLE,
  applicantId: '15',
  result: 'fail',
  previousApplicant: { applicantId: '14', page: 1 },
  nextApplicant: null,
}

const SAMPLES = [
  MANY_QUESTIONS_SAMPLE,
  PENDING_EVALUATION_SAMPLE,
  NO_EVALUATION_SAMPLE,
  CONFIRMED_PASS_SAMPLE,
  CONFIRMED_FAIL_SAMPLE,
]

function getApplicantOpinionsSample(applicantId: string) {
  return SAMPLES.find((sample) => sample.applicantId === applicantId) ?? APPLICANT_OPINIONS_SAMPLE
}

export { getApplicantOpinionsSample }
