import type { ResultNoticeTarget } from '@/features/recruitment/types/resultNotice'
import {
  AddInterviewTrackDocument,
  CancelInterviewTimetableEditDocument,
  ConfirmInterviewTimetableDocument,
  ApplicantOpinionsDocument,
  ConfirmDocResultDocument,
  DocEvaluationApplicationChipsDocument,
  DocEvaluationApplicationDetailDocument,
  DocEvaluationApplicationsDocument,
  DocEvaluationSummaryDocument,
  GenerateInterviewTimetableDocument,
  InterviewTimetableDocument,
  InterviewTimetablePostingDocument,
  MyDocEvaluationDocument,
  OpinionEvaluatorsDocument,
  PostingApplicationsDocument,
  PostingQuestionsDocument,
  RecruitmentPostingDocument,
  ResultMessageProgressDocument,
  ResultMessagesDocument,
  SaveMessageDocument,
  SendMessagesDocument,
  SaveDocEvaluationDocument,
  SetDocResultDocument,
  StartInterviewTimetableEditDocument,
  TimetableInterviewersDocument,
  UpdateInterviewDocument,
  type DocEvaluationApplicationsQueryVariables,
  type MessageTarget,
  type DocEvaluationSummaryQueryVariables,
  type PostingApplicationsQueryVariables,
  type SaveDocEvaluationMutationVariables,
  type SetDocResultMutationVariables,
  type UpdateInterviewMutationVariables,
} from '@/gql/graphql'
import { requestGraphQL } from '@/lib/graphqlClient'

async function getRecruitmentPosting(postingId: string) {
  const data = await requestGraphQL(RecruitmentPostingDocument, { id: postingId })
  return data.posting
}

async function getPostingApplications(variables: PostingApplicationsQueryVariables) {
  const data = await requestGraphQL(PostingApplicationsDocument, variables)
  return data.postingApplications
}

async function getDocEvaluationApplications(variables: DocEvaluationApplicationsQueryVariables) {
  const data = await requestGraphQL(DocEvaluationApplicationsDocument, variables)
  return data.docEvaluationApplications
}

async function getDocEvaluationApplicationChips(postingId: string) {
  const data = await requestGraphQL(DocEvaluationApplicationChipsDocument, { postingId })
  return data.docEvaluationApplicationChips
}

async function getDocEvaluationApplicationDetail(applicationId: string) {
  const data = await requestGraphQL(DocEvaluationApplicationDetailDocument, { id: applicationId })
  return data.application
}

async function getPostingQuestions(postingId: string) {
  const data = await requestGraphQL(PostingQuestionsDocument, { id: postingId })
  return data.posting.questions
}

async function getMyDocEvaluation(applicationId: string) {
  const data = await requestGraphQL(MyDocEvaluationDocument, { applicationId })
  return data.myDocEvaluation
}

async function saveDocEvaluation(variables: SaveDocEvaluationMutationVariables) {
  const data = await requestGraphQL(SaveDocEvaluationDocument, variables)
  return data.saveDocEvaluation
}

async function getDocEvaluationSummary(variables: DocEvaluationSummaryQueryVariables) {
  const data = await requestGraphQL(DocEvaluationSummaryDocument, variables)
  return data.docEvaluationSummary
}

async function setDocResult(variables: SetDocResultMutationVariables) {
  const data = await requestGraphQL(SetDocResultDocument, variables)
  return data.setDocResult
}

async function confirmDocResult(postingId: string) {
  const data = await requestGraphQL(ConfirmDocResultDocument, { postingId })
  return data.confirmDocResult
}

const RESULT_MESSAGE_TARGET = {
  pass: 'PASS',
  fail: 'FAIL',
} satisfies Record<ResultNoticeTarget, MessageTarget>

// 최종 결과 안내가 생기면 type 인자 추가
async function getResultMessages(postingId: string) {
  const data = await requestGraphQL(ResultMessagesDocument, { postingId, type: 'DOC_RESULT' })
  return data.resultMessages
}

// 발송 중 진행률만
async function getResultMessageProgress(postingId: string) {
  const data = await requestGraphQL(ResultMessageProgressDocument, {
    postingId,
    type: 'DOC_RESULT',
  })
  return data.resultMessages
}

type SaveResultMessageVariables = {
  postingId: string
  target: ResultNoticeTarget
  subject: string
  body: string
}

async function saveResultMessage({ target, ...variables }: SaveResultMessageVariables) {
  const data = await requestGraphQL(SaveMessageDocument, {
    ...variables,
    type: 'DOC_RESULT',
    target: RESULT_MESSAGE_TARGET[target],
  })
  return data.saveMessage
}

// 응답은 발송 시작 직후 상태
async function sendResultMessages(postingId: string, targets: readonly ResultNoticeTarget[]) {
  const data = await requestGraphQL(SendMessagesDocument, {
    postingId,
    type: 'DOC_RESULT',
    targets: targets.map((target) => RESULT_MESSAGE_TARGET[target]),
  })
  return data.sendMessages
}

async function getInterviewTimetable(postingId: string) {
  const data = await requestGraphQL(InterviewTimetableDocument, { postingId })
  return data.interviewTimetable
}

// 머리글 면접 규칙과 면접관 후보 조회용 단체
async function getInterviewTimetablePosting(postingId: string) {
  const data = await requestGraphQL(InterviewTimetablePostingDocument, { id: postingId })
  return data.posting
}

async function getTimetableInterviewers(organizationId: string) {
  const data = await requestGraphQL(TimetableInterviewersDocument, { organizationId })
  return data.members
}

// 확정 전이면 배정·면접관·장소를 지우고 다시 자동 배정, 늘린 열은 유지
async function generateInterviewTimetable(postingId: string) {
  const data = await requestGraphQL(GenerateInterviewTimetableDocument, { postingId })
  return data.generateInterviewTimetable
}

async function addInterviewTrack(postingId: string, date: string) {
  const data = await requestGraphQL(AddInterviewTrackDocument, { postingId, date })
  return data.addInterviewTrack
}

// 수정 모드면 고친 내용으로 다시 확정
async function confirmInterviewTimetable(postingId: string) {
  const data = await requestGraphQL(ConfirmInterviewTimetableDocument, { postingId })
  return data.confirmInterviewTimetable
}

async function startInterviewTimetableEdit(postingId: string) {
  const data = await requestGraphQL(StartInterviewTimetableEditDocument, { postingId })
  return data.startInterviewTimetableEdit
}

// 고친 내용을 버리고 확정 때 타임테이블로 되돌림
async function cancelInterviewTimetableEdit(postingId: string) {
  const data = await requestGraphQL(CancelInterviewTimetableEditDocument, { postingId })
  return data.cancelInterviewTimetableEdit
}

// interviewId 없으면 input의 startAt·track 칸에 새로 생성
async function updateInterview(variables: UpdateInterviewMutationVariables) {
  const data = await requestGraphQL(UpdateInterviewDocument, variables)
  return data.updateInterview
}

// 운영진 의견 페이지, 운영진별 평가는 작성 중(DRAFT)도 포함
async function getApplicantOpinions(applicationId: string) {
  const data = await requestGraphQL(ApplicantOpinionsDocument, { id: applicationId })
  return data.application
}

async function getOpinionEvaluators(organizationId: string) {
  const data = await requestGraphQL(OpinionEvaluatorsDocument, { organizationId })
  return data.members
}

export {
  addInterviewTrack,
  cancelInterviewTimetableEdit,
  confirmDocResult,
  confirmInterviewTimetable,
  getDocEvaluationApplicationChips,
  getDocEvaluationApplicationDetail,
  getDocEvaluationApplications,
  generateInterviewTimetable,
  getApplicantOpinions,
  getDocEvaluationSummary,
  getInterviewTimetable,
  getInterviewTimetablePosting,
  getMyDocEvaluation,
  getOpinionEvaluators,
  getPostingApplications,
  getPostingQuestions,
  getRecruitmentPosting,
  getResultMessageProgress,
  getResultMessages,
  getTimetableInterviewers,
  saveDocEvaluation,
  saveResultMessage,
  sendResultMessages,
  setDocResult,
  startInterviewTimetableEdit,
  updateInterview,
}
