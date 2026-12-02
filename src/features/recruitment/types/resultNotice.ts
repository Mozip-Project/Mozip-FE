import type { DocumentResult } from '@/features/recruitment/types/documentResult'

// 결과 안내 메시지는 합격·불합격 두 종류만 발송
type ResultNoticeTarget = Extract<DocumentResult, 'pass' | 'fail'>

const RESULT_NOTICE_TARGETS = ['pass', 'fail'] as const satisfies readonly ResultNoticeTarget[]

const RESULT_NOTICE_TARGET_LABEL = {
  pass: '합격자',
  fail: '불합격자',
} satisfies Record<ResultNoticeTarget, string>

// TODO: 결과 안내 API 명세 확정 후 서버 변수명과 맞추기
type ResultNoticeVariable = '이름' | '공고명' | '포지션' | '면접 기간' | '면접 일시' | '면접 장소'

// 값이 없는 변수는 미리보기에 `{변수}` 그대로 표시
type ResultNoticeVariableValues = Partial<Record<ResultNoticeVariable, string>>

type ResultNoticeMessage = {
  subject: string
  body: string
}

type RecipientDelivery =
  | { status: 'pending' }
  | { status: 'delivered' }
  | { status: 'failed'; message: string }
  | { status: 'emailCheck'; message: string }

// 같은 행으로 다시 이동해도 스크롤하도록 요청마다 새 객체로 전달
type RecipientFocusRequest = {
  recipientId: string
}

// 면접 정보 안내에서만 있음, 확정한 타임테이블 값
type ResultNoticeInterviewSchedule = {
  dateTime: string
  // 장소를 정하지 않은 면접 칸은 null
  place: string | null
}

type ResultNoticeRecipient = {
  id: string
  name: string
  // 서버 포지션 이름, 포지션 없는 모집은 null
  position: string | null
  // 연락 이메일이 없으면 null
  email: string | null
  delivery: RecipientDelivery
  interviewSchedule?: ResultNoticeInterviewSchedule
}

// 발송 중 재조회 간격, 진행 막대 전환 시간과 같음
const RESULT_NOTICE_POLL_INTERVAL_MS = 2000

// 이미 발송했거나 발송 중인 메시지에 저장·발송 요청
const MESSAGE_ALREADY_SENT_CODE = 'MESSAGE_409'

// 서류 결과만 안내(취합에서 진입)와 면접 정보까지 안내(타임테이블 확정 후 진입)
type ResultNoticeKind = 'document' | 'interview'

// 발송 창·하단 바 문구의 발송 대상
const RESULT_NOTICE_SEND_SUBJECT = {
  document: '서류 결과를',
  interview: '서류 결과와 면접 일정을',
} satisfies Record<ResultNoticeKind, string>

// 대상 하나의 발송 결과, 받는 사람별 전달 상태 포함
type ResultNoticeTargetSendResult = {
  message: ResultNoticeMessage
  recipients: ResultNoticeRecipient[]
  // 발송 중이면 받는 사람별 결과 대신 진행률 조회의 전달 수
  sendingDeliveredCount?: number
}

// 이메일 확인 필요 인원은 발송 인원에서 제외
type ResultNoticeDeliverySummary = {
  totalCount: number
  sentCount: number
  deliveredCount: number
  failedRecipients: ResultNoticeRecipient[]
}

type ResultNoticeMissingField = 'subject' | 'body' | 'both'

// 결과 안내 하단 바 상태
type ResultNoticeSendState =
  // 한쪽 탭 받는 사람 0명, target 메시지만 확인. 빈 칸이 없으면 missingField는 null
  | {
      type: 'singleTarget'
      target: ResultNoticeTarget
      missingField: ResultNoticeMissingField | null
    }
  // 불합격자 탭에 들어가기 전(지금 탭은 합격자), 불합격자 탭 진입 시 확인 처리
  | { type: 'reviewPending'; canSendCurrent: boolean }
  // target은 빈 칸이 있는 탭, 지금 탭이 아니면 지금 탭만 발송 가능
  | { type: 'missingInput'; target: ResultNoticeTarget; missingField: ResultNoticeMissingField }
  | { type: 'ready' }
  | { type: 'sending' }
  // 한쪽만 발송, 남은 탭 메시지가 비어 있으면 발송 불가
  | { type: 'partiallySent'; unsentTarget: ResultNoticeTarget; canSendUnsent: boolean }
  | { type: 'allSent' }

export {
  MESSAGE_ALREADY_SENT_CODE,
  RESULT_NOTICE_POLL_INTERVAL_MS,
  RESULT_NOTICE_SEND_SUBJECT,
  RESULT_NOTICE_TARGET_LABEL,
  RESULT_NOTICE_TARGETS,
}
export type {
  RecipientDelivery,
  RecipientFocusRequest,
  ResultNoticeDeliverySummary,
  ResultNoticeKind,
  ResultNoticeMessage,
  ResultNoticeMissingField,
  ResultNoticeRecipient,
  ResultNoticeSendState,
  ResultNoticeTarget,
  ResultNoticeTargetSendResult,
  ResultNoticeVariable,
  ResultNoticeVariableValues,
}
