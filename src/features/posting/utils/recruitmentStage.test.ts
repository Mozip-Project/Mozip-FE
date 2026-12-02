import { describe, expect, it } from 'vitest'
import type {
  InterviewRecruitmentStage,
  RecruitmentSchedule,
} from '@/features/posting/types/managedPosting'
import { getRecruitmentSteps, getRecruitmentStageGuideMessage } from './recruitmentStage'

const STEPPER_SCHEDULE: RecruitmentSchedule = {
  postingCompletedAt: '2026-10-01',
  applicationDeadline: '2026-10-15',
  documentReviewCompletedAt: '2026-10-18',
  documentResultDate: '2026-10-18',
  finalResultDate: '2026-10-27',
}

function summarize(steps: ReturnType<typeof getRecruitmentSteps>) {
  return steps.map(({ label, status, dateLabel }) => [label, status, dateLabel])
}

describe('getRecruitmentSteps', () => {
  it('면접 없는 모집은 4단계, 작성 중에는 이후 마감·발표일만 표시', () => {
    const steps = getRecruitmentSteps({
      stage: 'posting',
      hasInterview: false,
      schedule: STEPPER_SCHEDULE,
    })

    expect(summarize(steps)).toEqual([
      ['공고 작성', 'current', null],
      ['지원 접수', 'upcoming', '10/15 (목) 마감'],
      ['서류 평가', 'upcoming', null],
      ['최종 결과', 'upcoming', '10/27 (화) 발표'],
    ])
  })

  it('모집 일정 입력 전인 작성 중 공고는 마감·발표일 대신 일정 미정 표시', () => {
    const steps = getRecruitmentSteps({
      stage: 'posting',
      hasInterview: true,
      schedule: {
        postingCompletedAt: null,
        applicationDeadline: null,
        documentReviewCompletedAt: null,
        documentResultDate: null,
        finalResultDate: null,
      },
    })

    expect(summarize(steps)).toEqual([
      ['공고 작성', 'current', null],
      ['지원 접수', 'upcoming', '일정 미정'],
      ['서류 평가', 'upcoming', null],
      ['서류 결과', 'upcoming', '일정 미정'],
    ])
  })

  it('지난 단계는 완료일, 현재 지원 접수는 마감일 표시', () => {
    const steps = getRecruitmentSteps({
      stage: 'application',
      hasInterview: false,
      schedule: STEPPER_SCHEDULE,
    })

    expect(summarize(steps).slice(0, 2)).toEqual([
      ['공고 작성', 'done', '10/1 (목) 완료'],
      ['지원 접수', 'current', '10/15 (목) 마감'],
    ])
  })

  it('면접 모집도 4단계, 마지막 단계는 서류 결과 발표일 표시', () => {
    const steps = getRecruitmentSteps({
      stage: 'documentResult',
      hasInterview: true,
      schedule: STEPPER_SCHEDULE,
    })

    expect(summarize(steps)).toEqual([
      ['공고 작성', 'done', '10/1 (목) 완료'],
      ['지원 접수', 'done', '10/15 (목) 완료'],
      ['서류 평가', 'done', '10/18 (일) 완료'],
      ['서류 결과', 'current', '10/18 (일) 발표'],
    ])
  })

  it('진행 중인 서류 평가도 결과를 확정했으면 확정일 표시', () => {
    const steps = getRecruitmentSteps({
      stage: 'documentReview',
      hasInterview: false,
      schedule: STEPPER_SCHEDULE,
    })

    expect(steps[2]).toMatchObject({
      label: '서류 평가',
      status: 'current',
      dateLabel: '10/18 (일) 완료',
    })
  })

  it('완료일이 아직 없는 평가 단계는 날짜 생략', () => {
    const steps = getRecruitmentSteps({
      stage: 'finalResult',
      hasInterview: false,
      schedule: { ...STEPPER_SCHEDULE, documentReviewCompletedAt: null },
    })

    expect(steps[2]).toMatchObject({ label: '서류 평가', status: 'done', dateLabel: null })
  })
})

const GUIDE_SCHEDULE: RecruitmentSchedule = {
  postingCompletedAt: '2026-10-01',
  applicationDeadline: '2026-10-15',
  documentReviewCompletedAt: null,
  documentResultDate: '2026-10-18',
  finalResultDate: '2026-10-27',
}

describe('getRecruitmentStageGuideMessage', () => {
  it.each<[InterviewRecruitmentStage, string]>([
    ['posting', '공고 작성을 완료해 주세요'],
    ['application', '지원 접수가 10/15 (목)에 마감돼요'],
    ['documentReview', '10/18 (일)에 서류 결과가 안내될 예정이에요'],
    ['documentResult', '10/18 (일)까지 서류 결과를 안내해 주세요'],
  ])('면접 모집의 %s 단계는 해당 일정으로 안내 문구 생성', (stage, message) => {
    expect(
      getRecruitmentStageGuideMessage({ stage, hasInterview: true, schedule: GUIDE_SCHEDULE }),
    ).toBe(message)
  })

  it('면접 없는 모집의 서류 평가 단계는 최종 결과 일정으로 안내', () => {
    expect(
      getRecruitmentStageGuideMessage({
        stage: 'documentReview',
        hasInterview: false,
        schedule: GUIDE_SCHEDULE,
      }),
    ).toBe('10/27 (화)에 최종 결과가 안내될 예정이에요')
  })

  it('면접 없는 모집의 최종 결과 단계는 최종 결과 발표일까지 안내 요청', () => {
    expect(
      getRecruitmentStageGuideMessage({
        stage: 'finalResult',
        hasInterview: false,
        schedule: GUIDE_SCHEDULE,
      }),
    ).toBe('10/27 (화)까지 최종 결과를 안내해 주세요')
  })
})
