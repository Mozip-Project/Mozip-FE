import { describe, expect, it } from 'vitest'
import type { PostingQuestion } from '@/features/posting/types'
import type { ApplicationAnswerValues } from '@/features/recruitment/schemas/applicationAnswerSchema'
import { toApplicationInput } from './applicationInput'

const BASE = { title: '문항', description: null, isRequired: true }

const ACTIVITY_QUESTION: PostingQuestion = {
  ...BASE,
  id: 'experience',
  type: 'activity',
  activityFields: ['period', 'achievement'],
  maxActivityCount: 3,
}

const QUESTIONS: PostingQuestion[] = [
  { ...BASE, id: 'motivation', type: 'text', maxLength: 500 },
  { ...BASE, id: 'empty-text', type: 'text', maxLength: 500 },
  ACTIVITY_QUESTION,
  {
    ...BASE,
    id: 'portfolio',
    type: 'file',
    acceptsFile: true,
    acceptsLink: true,
    fileTypes: ['pdf'],
  },
  {
    ...BASE,
    id: 'interview-time',
    type: 'availability',
    interviewSlots: ['2026-12-01T13:00', '2026-12-01T13:30'],
    interviewMinutes: 30,
  },
]

const EMPTY_INFO = { positionId: '', department: '', grade: null, photoFileKey: null }

function createAnswers(overrides: Partial<ApplicationAnswerValues> = {}): ApplicationAnswerValues {
  return { texts: {}, activities: {}, files: {}, availabilities: {}, ...overrides }
}

describe('toApplicationInput', () => {
  it('문항 유형별 답변을 저장 입력으로 바꾸고 면접 시간은 availableTimes로 보낸다', () => {
    const input = toApplicationInput({
      info: {
        positionId: 'design',
        department: ' 컴퓨터공학과 ',
        grade: 'THIRD',
        photoFileKey: 'profile-image/a.png',
      },
      questions: QUESTIONS,
      answers: createAnswers({
        texts: { motivation: '지원 동기', 'empty-text': '' },
        activities: {
          experience: [
            { id: 'a', name: '동아리', period: '2025.03 ~ 2025.06', role: '팀장', achievement: '' },
            { id: 'b', name: '', period: '', role: '', achievement: '' },
          ],
        },
        files: {
          portfolio: {
            files: [
              {
                id: 'f1',
                name: '포트폴리오.pdf',
                size: 10,
                status: 'uploaded',
                fileKey: 'application-attachment/1.pdf',
              },
              { id: 'f2', name: '올리는중.pdf', size: 10, status: 'uploading' },
              { id: 'f3', name: '실패.pdf', size: 10, status: 'uploadFailed' },
            ],
            links: [
              { id: 'l1', url: 'behance.net/mozip' },
              { id: 'l2', url: '잘못된 주소' },
            ],
          },
        },
        availabilities: { 'interview-time': ['2026-12-01T13:30', '2026-12-01T13:00'] },
      }),
    })

    expect(input).toEqual({
      positionId: 'design',
      department: '컴퓨터공학과',
      grade: 'THIRD',
      profileImageFileKey: 'profile-image/a.png',
      answers: [
        { questionId: 'motivation', content: '지원 동기' },
        { questionId: 'empty-text', content: null },
        // 표 답변은 활동명 다음 켠 항목 순서의 행 배열, 모두 빈 행은 제외
        {
          questionId: 'experience',
          content: JSON.stringify([['동아리', '2025.03 ~ 2025.06', '']]),
        },
        {
          questionId: 'portfolio',
          attachments: [
            { type: 'FILE', url: 'application-attachment/1.pdf', fileName: '포트폴리오.pdf' },
            { type: 'LINK', url: 'https://behance.net/mozip' },
          ],
        },
      ],
      availableTimes: ['2026-12-01T13:30:00+09:00', '2026-12-01T13:00:00+09:00'],
    })
  })

  it('포지션을 고르지 않았거나 없는 모집이면 positionId null, 비운 학과·학년·사진은 null, 면접 문항이 없으면 availableTimes null', () => {
    const input = toApplicationInput({
      info: { ...EMPTY_INFO, department: '   ' },
      questions: [ACTIVITY_QUESTION],
      answers: createAnswers(),
    })

    expect(input).toEqual({
      positionId: null,
      department: null,
      grade: null,
      profileImageFileKey: null,
      answers: [{ questionId: 'experience', content: null }],
      availableTimes: null,
    })
  })
})
