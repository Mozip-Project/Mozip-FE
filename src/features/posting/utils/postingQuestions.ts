import {
  ACTIVITY_FIELDS,
  type PostingQuestion,
  type PostingQuestionSet,
  type PostingQuestionType,
} from '@/features/posting/schemas/postingFormSchema'
import type { PostingMethodValues } from '@/features/posting/schemas/postingMethodSchema'

const DEFAULT_MAX_LENGTH = '500'
const DEFAULT_MAX_ACTIVITY_COUNT = 3

const DEFAULT_QUESTION_TITLES = [
  '자기소개를 해 주세요',
  '지원 동기를 작성해 주세요',
  '지원 분야와 관련된 경험을 알려 주세요',
]

function createQuestion(type: PostingQuestionType, title = ''): PostingQuestion {
  return {
    id: crypto.randomUUID(),
    type,
    title,
    description: '',
    maxLength: DEFAULT_MAX_LENGTH,
    isRequired: true,
    acceptsFile: true,
    acceptsLink: true,
    fileTypes: [],
    activityFields: [...ACTIVITY_FIELDS],
    maxActivityCount: DEFAULT_MAX_ACTIVITY_COUNT,
  }
}

function createDefaultQuestionSet() {
  return { questions: DEFAULT_QUESTION_TITLES.map((title) => createQuestion('text', title)) }
}

// 통합 모집은 포지션 탭 없이 문항 묶음 하나
function getPositionNames({ recruitType, positions }: PostingMethodValues) {
  return recruitType === 'position' ? positions.map((position) => position.name) : []
}

// 작성한 문항은 유지하고 포지션 수 변화만 반영
function resizeQuestionSets(questionSets: PostingQuestionSet[], setCount: number) {
  return Array.from(
    { length: setCount },
    (_, index) => questionSets[index] ?? createDefaultQuestionSet(),
  )
}

const QUESTION_TEMPLATE_IDS = ['teamwork', 'commitment', 'portfolio'] as const

type QuestionTemplateId = (typeof QUESTION_TEMPLATE_IDS)[number]

const QUESTION_TEMPLATE_LABEL = {
  teamwork: '팀워크형',
  commitment: '활동 의지형',
  portfolio: '포트폴리오형',
} satisfies Record<QuestionTemplateId, string>

function createTextQuestion(title: string, maxLength: string) {
  return { ...createQuestion('text', title), maxLength }
}

function createTemplateQuestions(templateId: QuestionTemplateId): PostingQuestion[] {
  switch (templateId) {
    case 'teamwork':
      return [
        createTextQuestion('팀 활동에서 협업한 경험과 내 역할을 알려 주세요.', '700'),
        createTextQuestion('활동 중 문제를 해결한 경험을 알려 주세요.', '700'),
        createTextQuestion('팀원과 갈등을 해결한 경험을 알려 주세요.', '700'),
      ]
    case 'commitment':
      return [
        createTextQuestion('활동 기간 동안 이루고 싶은 목표를 작성해 주세요.', '700'),
        createTextQuestion(
          '활동에 투입할 수 있는 시간과 다른 일정과의 병행 계획을 알려 주세요.',
          '700',
        ),
        createTextQuestion('이 활동으로 얻고 싶은 것은 무엇인가요?', '700'),
      ]
    case 'portfolio':
      return [
        {
          ...createQuestion('file', '포트폴리오 또는 결과물을 첨부해 주세요.'),
          fileTypes: ['pdf', 'image'],
        },
        createTextQuestion('대표 결과물에 대해 설명해 주세요. (기획 의도, 내 역할 등)', '700'),
        createTextQuestion('작업에 사용한 도구나 기술을 알려 주세요.', '300'),
      ]
  }
}

export {
  createQuestion,
  createTemplateQuestions,
  DEFAULT_QUESTION_TITLES,
  getPositionNames,
  QUESTION_TEMPLATE_IDS,
  QUESTION_TEMPLATE_LABEL,
  resizeQuestionSets,
}
export type { QuestionTemplateId }
