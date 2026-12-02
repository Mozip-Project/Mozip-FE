import type {
  DocEvaluationApplicationsQueryVariables,
  DocEvaluationSummaryQueryVariables,
  PostingApplicationsQueryVariables,
} from '@/gql/graphql'

// 모집 관리 화면들이 같은 공고를 다뤄 공고 ID 아래로 묶음
const recruitmentKeys = {
  all: (postingId: string) => ['recruitment', postingId] as const,
  posting: (postingId: string) => [...recruitmentKeys.all(postingId), 'posting'] as const,

  // 지원자 관리
  applications: (postingId: string) => [...recruitmentKeys.all(postingId), 'applications'] as const,
  applicationList: (variables: PostingApplicationsQueryVariables) =>
    [...recruitmentKeys.applications(String(variables.postingId)), variables] as const,

  // 서류 평가
  docEvaluations: (postingId: string) =>
    [...recruitmentKeys.all(postingId), 'docEvaluations'] as const,
  docEvaluationList: (variables: DocEvaluationApplicationsQueryVariables) =>
    [...recruitmentKeys.docEvaluations(String(variables.postingId)), variables] as const,

  // 서류 평가하기 칩, 저장 뒤 목록 재조회에 섞이지 않게 서류 평가 목록과 분리
  docEvaluationChips: (postingId: string) =>
    [...recruitmentKeys.all(postingId), 'docEvaluationChips'] as const,
  postingQuestions: (postingId: string) =>
    [...recruitmentKeys.all(postingId), 'postingQuestions'] as const,
  docEvaluationApplication: (postingId: string, applicationId: string) =>
    [...recruitmentKeys.all(postingId), 'docEvaluationApplication', applicationId] as const,
  myDocEvaluation: (postingId: string, applicationId: string) =>
    [...recruitmentKeys.all(postingId), 'myDocEvaluation', applicationId] as const,

  // 서류 평가 취합
  docSummaries: (postingId: string) => [...recruitmentKeys.all(postingId), 'docSummary'] as const,
  docSummaryList: (variables: DocEvaluationSummaryQueryVariables) =>
    [...recruitmentKeys.docSummaries(String(variables.postingId)), variables] as const,

  resultMessages: (postingId: string) =>
    [...recruitmentKeys.all(postingId), 'resultMessages'] as const,
  // 발송 중 폴링용, 전체 조회와 분리
  resultMessageProgress: (postingId: string) =>
    [...recruitmentKeys.all(postingId), 'resultMessageProgress'] as const,

  // 운영진 의견
  applicantOpinionsAll: (postingId: string) =>
    [...recruitmentKeys.all(postingId), 'applicantOpinions'] as const,
  applicantOpinions: (postingId: string, applicantId: string) =>
    [...recruitmentKeys.applicantOpinionsAll(postingId), applicantId] as const,
  opinionEvaluators: (organizationId: string) =>
    ['recruitment', 'opinionEvaluators', organizationId] as const,

  // 면접 타임테이블
  interviewTimetable: (postingId: string) =>
    [...recruitmentKeys.all(postingId), 'interviewTimetable'] as const,
  // 모집 관리 공통 공고 정보(posting)와 필드가 달라 분리
  interviewTimetablePosting: (postingId: string) =>
    [...recruitmentKeys.all(postingId), 'interviewTimetablePosting'] as const,
  timetableInterviewers: (organizationId: string) =>
    ['recruitment', 'timetableInterviewers', organizationId] as const,
}

const recruitmentMutationKeys = {
  saveDocEvaluation: (postingId: string, applicationId: string) =>
    ['recruitment', postingId, 'saveDocEvaluation', applicationId] as const,
}

export { recruitmentKeys, recruitmentMutationKeys }
