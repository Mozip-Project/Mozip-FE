import type { ApplicantOpinions } from '@/features/recruitment/types'

// TODO: 운영진 의견 조회 API 연결 후 삭제
const APPLICANT_OPINIONS_SAMPLE: ApplicantOpinions = {
  applicantId: '10',
  name: '한결',
  positionName: '개발',
  rank: 4,
  totalCount: 48,
  averageScore: 3.2,
  result: 'hold',
  questions: [
    { id: 'q1', title: '지원 동기' },
    { id: 'q2', title: '협업 경험' },
    { id: 'q3', title: '포트폴리오' },
    { id: 'q4', title: '성장 목표' },
    { id: 'q5', title: '활동 계획' },
  ],
  evaluators: [
    {
      id: 'member-1',
      name: '김하준',
      teamName: '디자인팀',
      scores: [4, 3, 4, 3, 4],
      averageScore: 3.6,
      opinion: 'pass',
      memo: '포트폴리오 완성도가 높고, 사용자 리서치 경험이 구체적이에요. 프로젝트마다 본인이 맡은 역할과 결과를 분명하게 설명했어요.',
      evaluatedAt: '2026-10-14T21:30:00+09:00',
    },
    {
      id: 'member-2',
      name: '박지우',
      teamName: '디자인팀',
      scores: [3, 3, 3, 3, 3],
      averageScore: 3,
      opinion: 'hold',
      memo: null,
      evaluatedAt: '2026-10-14T20:12:00+09:00',
    },
    {
      id: 'member-3',
      name: '이도현',
      teamName: '기획팀',
      scores: [3, 2, 4, 3, 3],
      averageScore: 3,
      opinion: 'hold',
      memo: '협업 경험이 조금 약해요. 팀 프로젝트에서 본인 역할 설명이 짧아서 면접에서 갈등을 해결한 사례를 확인하면 좋겠어요.',
      evaluatedAt: '2026-10-13T23:48:00+09:00',
    },
  ],
  order: 4,
  previousApplicantId: '9',
  nextApplicantId: '11',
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
  questions: MANY_QUESTION_TITLES.map((title, index) => ({ id: `q${index + 1}`, title })),
  evaluators: APPLICANT_OPINIONS_SAMPLE.evaluators.map((evaluator, index) => ({
    ...evaluator,
    ...MANY_QUESTION_SCORES[index],
  })),
  order: 5,
  previousApplicantId: '10',
  nextApplicantId: '12',
}

function getApplicantOpinionsSample(applicantId: string) {
  return applicantId === MANY_QUESTIONS_SAMPLE.applicantId
    ? MANY_QUESTIONS_SAMPLE
    : APPLICANT_OPINIONS_SAMPLE
}

export { getApplicantOpinionsSample }
