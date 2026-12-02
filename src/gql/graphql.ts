/* eslint-disable */
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
import type { DocumentTypeDecoration } from '@graphql-typed-document-node/core';
export type AnswerInput = {
  /** FILE_LINK 문항만 */
  attachments?: Array<AttachmentInput> | null | undefined;
  /** TEXT는 그대로, SINGLE_CHOICE는 선택지 문자열 그대로, MULTI_CHOICE는 선택값 JSON 배열 문자열(예: ["a","b"]), TABLE은 행 단위 JSON 중첩 배열 문자열(예: [["a","b"],["c","d"]]) */
  content?: string | null | undefined;
  questionId: string | number;
};

export type ApplicationInput = {
  answers?: Array<AnswerInput> | null | undefined;
  /** 면접 가능 시간 블록의 시작 시각 목록. 면접 없는 공고면 무시 */
  availableTimes?: Array<string> | null | undefined;
  /** 최대 100자. positionId/answers/availableTimes처럼 통째로 덮어씀 */
  department?: string | null | undefined;
  grade?: Grade | null | undefined;
  /** null = 포지션 없는 모집 */
  positionId?: string | number | null | undefined;
  /** 파일 업로드 URL 발급(purpose=PROFILE_IMAGE)으로 받은 fileKey. 통째로 덮어씀 */
  profileImageFileKey?: string | null | undefined;
};

/** 지원서 목록 정렬. 지원자 관리와 서류 평가 목록이 같이 쓴다. 취합 목록 정렬은 DocSummarySort */
export type ApplicationSort =
  | 'NAME_ASC'
  | 'NAME_DESC'
  | 'SUBMITTED_ASC'
  | 'SUBMITTED_DESC';

/** 지원서, 답변, 첨부 */
export type ApplicationStatus =
  | 'DRAFT'
  | 'SUBMITTED';

/** 면접관 자동 배정 기준 (포지션 없는 모집은 자동 배정 없이 직접 추가) */
export type AssignRule =
  /** 팀 상관없이 운영진 전체 */
  | 'ALL_MEMBERS'
  /** 지원 포지션과 같은 팀 운영진 */
  | 'SAME_TEAM';

export type AttachmentInput = {
  fileName?: string | null | undefined;
  type: AttachmentType;
  /** FILE = presigned URL(purpose=APPLICATION_ATTACHMENT)로 올린 파일의 키/URL, LINK = 지원자가 입력한 링크 */
  url: string;
};

export type AttachmentType =
  | 'FILE'
  | 'LINK';

export type ChangePasswordInput = {
  currentPassword: string;
  /** 회원가입과 같은 규칙 (8~64자, 영문과 숫자 포함, 특수문자는 ASCII만 허용) */
  newPassword: string;
};

/** 학생회 세부 구분 (총학생회 / 단과대 / 학과) */
export type CouncilLevel =
  | 'COLLEGE'
  | 'DEPARTMENT'
  | 'UNIVERSITY';

export type CreateOrganizationInput = {
  /** 학생회는 선택, 그 외 단체는 넣으면 COMMON_400 (reason COUNCIL_LEVEL_NOT_ALLOWED) */
  councilLevel?: CouncilLevel | null | undefined;
  /** verifyOrganizationEmail로 10분 안에 인증한 메일. 인증 전이거나 10분이 지났으면 COMMON_400 (reason EMAIL_NOT_VERIFIED), 미승인되지 않은 단체가 쓰는 메일이면 ORG_409 (reason EMAIL_ALREADY_USED) */
  email: string;
  /** 1~50자, 앞뒤 공백은 지우고 저장. 미승인되지 않은 단체와 겹치면 ORG_409 (reason NAME_DUPLICATED). 대소문자는 무시하고 비교 */
  name: string;
  noTeam?: boolean;
  /** 파일 업로드 URL 발급(purpose=ORG_PROOF)으로 받은 fileKey */
  proofFileKey?: string | null | undefined;
  proofFileUrl?: string | null | undefined;
  proofLink?: string | null | undefined;
  /** 교내면 필수, 연합이면 넣으면 COMMON_400 (reason SCHOOL_NOT_ALLOWED) */
  schoolId?: string | number | null | undefined;
  scope: OrganizationScope;
  type: OrganizationType;
};

/** 서류 평가 1건의 저장 상태 */
export type DocEvaluationStatus =
  /** 자동 저장만 됨 */
  | 'DRAFT'
  /** 저장 버튼으로 저장함 */
  | 'SAVED';

/** 서류 평가 목록 탭 */
export type DocEvaluationTab =
  | 'ALL'
  /** 내 평가를 저장함 */
  | 'EVALUATED'
  /** 내 평가가 없거나 작성 중 */
  | 'NOT_EVALUATED';

export type DocResult =
  | 'FAIL'
  /** 보류 (남아 있으면 결과 확정 불가) */
  | 'HOLD'
  | 'PASS'
  /** 평가가 다 끝나지 않아 선택 불가 */
  | 'PENDING';

/** 취합 화면 탭. ALL은 결과를 고르지 않은(PENDING) 지원자까지 포함 */
export type DocResultTab =
  | 'ALL'
  | 'FAIL'
  | 'HOLD'
  | 'PASS';

export type DocScoreInput = {
  questionId: string | number;
  /** 1~5점 */
  score: number;
};

/** 취합 목록 정렬 */
export type DocSummarySort =
  | 'NAME_ASC'
  | 'NAME_DESC'
  /** 합격 의견 많은 순 */
  | 'PASS_OPINION_DESC'
  /** 평균 점수 낮은 순, 점수가 없는 지원자는 뒤로 */
  | 'SCORE_ASC'
  /** 평균 점수 높은 순, 점수가 없는 지원자는 뒤로 */
  | 'SCORE_DESC';

/** 서버가 판단한 이메일 경고. 경고가 있는 지원자는 발송 대상에서 빠짐 */
export type EmailWarning =
  /** 연락 이메일이 없거나 주소 형식이 아님 */
  | 'MISSING'
  /** 흔한 메일 도메인 또는 학교 메일 도메인과 한 글자만 다름 (gmal.com -> gmail.com) */
  | 'SUSPICIOUS_DOMAIN';

/** FILE_LINK 문항이 파일로 받을 수 있는 형식 */
export type FileType =
  | 'IMAGE'
  | 'MP4'
  | 'PDF'
  | 'PPT';

export type FinalResult =
  | 'FAIL'
  | 'PASS'
  | 'PENDING';

export type Grade =
  /** 5학년 이상 */
  | 'FIFTH_OR_ABOVE'
  | 'FIRST'
  | 'FOURTH'
  /** 졸업 유예 */
  | 'GRADUATION_DEFERRED'
  | 'SECOND'
  | 'THIRD';

/** 면접 칸 하나에 넣을 값. null인 필드는 그대로 둠 */
export type InterviewInput = {
  /** 이 칸의 지원자 전체. 다른 칸에 있던 지원자는 옮겨 오고 목록에서 빠진 지원자는 미배정이 됨. 2명 이상이면 그룹 면접 */
  applicationIds?: Array<string | number> | null | undefined;
  /** 칸의 id. 없으면 startAt과 track이 가리키는 칸 (이미 있으면 그 칸, 없으면 새로 만듦) */
  id?: string | number | null | undefined;
  /** 이 칸의 면접관(Member id) 전체 */
  interviewerMemberIds?: Array<string | number> | null | undefined;
  /** 면접 장소, 100자까지. 빈 문자열이면 비움 */
  location?: string | null | undefined;
  /** id가 없을 때 칸의 시작 시각, 열려 있는 블록의 시작 시각이어야 함 */
  startAt?: string | null | undefined;
  /** id가 없을 때 면접실 열 번호, 1부터 trackCount까지. 안 보내면 그 시각에 비어 있는 가장 앞 열 */
  track?: number | null | undefined;
};

export type InterviewTimeRangeInput = {
  closedSlots?: Array<string> | null | undefined;
  date: string;
  endTime: string;
  /** null = 포지션 없는 모집 또는 전체 공통. 2단계에서 먼저 저장된 Position의 id */
  positionId?: string | number | null | undefined;
  startTime: string;
};

export type MemberRole =
  | 'OPERATOR'
  | 'REPRESENTATIVE';

export type MessageDeliveryStatus =
  | 'FAILED'
  | 'PENDING'
  | 'SUCCESS';

export type MessageStatus =
  | 'DRAFT'
  /** 발송 시작. PENDING인 전달 내역이 남아 있음 */
  | 'SENDING'
  /** 전달 내역이 전부 SUCCESS 또는 FAILED로 끝남 */
  | 'SENT';

export type MessageTarget =
  | 'ALL'
  | 'FAIL'
  | 'PASS';

/** 지원자 안내 메시지 (공지, 결과 발표), 메일 발송 내역 */
export type MessageType =
  | 'DOC_RESULT'
  | 'FINAL_RESULT'
  | 'INTERVIEW'
  | 'NOTICE';

export type MessageVariable =
  | 'INTERVIEW_AT'
  | 'INTERVIEW_LOCATION'
  | 'INTERVIEW_PERIOD'
  | 'NAME'
  /** 포지션 없는 모집은 안 줌 */
  | 'POSITION';

/** 한 지원서에 대한 내 서류 평가 상태. 목록 행에서만 쓴다 */
export type MyDocEvaluationStatus =
  /** 자동 저장만 됨 */
  | 'DRAFT'
  /** 평가를 시작하지 않음 */
  | 'NONE'
  /** 저장 버튼으로 저장함 */
  | 'SAVED';

/** 공지 모달의 받는 사람 선택. 값은 MessageTarget과 같음 */
export type NoticeRecipientType =
  | 'ALL'
  | 'FAIL'
  | 'PASS';

/** 알림 탭(지원자/운영진), 알림 설정 토글, 출처 라벨, 이동 화면을 type으로 정함 */
export type NotificationType =
  | 'DOC_RESULT'
  | 'EVALUATION_DEADLINE'
  | 'EVALUATION_REQUEST'
  | 'FINAL_RESULT'
  | 'INTERVIEW_RESELECT'
  | 'INVITATION'
  | 'POSTING_NOTICE'
  | 'SCRAP_OPEN'
  | 'TRANSFER_APPROVED'
  | 'TRANSFER_REJECTED'
  | 'TRANSFER_REQUEST';

/** 평가 의견 (서류, 면접 공통) */
export type Opinion =
  | 'FAIL'
  | 'HOLD'
  | 'PASS';

export type OrganizationField =
  | 'ACADEMIC_STUDY'
  | 'CULTURE_HOBBY'
  | 'DESIGN_MEDIA'
  | 'ETC'
  | 'IT_DEV'
  | 'LANGUAGE_GLOBAL'
  | 'PERFORMANCE_MUSIC'
  | 'RELIGION'
  | 'SPORTS'
  | 'STARTUP_BUSINESS'
  | 'VOLUNTEER';

/** 교내 / 연합 (연합이면 학교 없음) */
export type OrganizationScope =
  | 'CAMPUS'
  | 'UNION';

/** 단체, 팀, 운영진, 초대, 대표자 인수 */
export type OrganizationType =
  | 'ACADEMIC'
  | 'CLUB'
  | 'STUDENT_COUNCIL';

export type PositionInput = {
  /** null = 모집 인원 미정, 1 이상 */
  headcount?: number | null | undefined;
  /** 최대 50자 */
  name: string;
  sortOrder: number;
  teamId?: string | number | null | undefined;
};

/**
 * 4단계 입력을 한 타입에 모아두고, 단계별로 그 단계에 해당하는 필드만 채워서 보냄.
 * 대부분은 필드를 안 보내거나 null을 보내면 똑같이 기존 값이 유지됨.
 * 단, semester/region/fee/eligibilityNote/activityStartedOn/activityEndedOn은 선택 항목이라 지울 수도 있어서
 * 필드를 안 보내면(생략) 기존 값 유지, null을 명시해서 보내면 지움으로 구분함
 */
export type PostingDraftInput = {
  /** 생략 = 기존 값 유지, null = 지움 */
  activityEndedOn?: string | null | undefined;
  /** 생략 = 기존 값 유지, null = 지움 */
  activityStartedOn?: string | null | undefined;
  allowEnrolled?: boolean | null | undefined;
  allowOnLeave?: boolean | null | undefined;
  assignRule?: AssignRule | null | undefined;
  /** 0분 이상 */
  breakMinutes?: number | null | undefined;
  content?: string | null | undefined;
  /** 서류 결과 발표 예정일(안내용). 생략/null = 기존 값 유지 (recruitStartAt/recruitEndAt과 같은 방식, 지울 수는 없음) */
  docResultScheduledAt?: string | null | undefined;
  /** 4단계 questions */
  docScorePerQuestion?: boolean | null | undefined;
  /** 최대 200자. 생략 = 기존 값 유지, null = 지움 */
  eligibilityNote?: string | null | undefined;
  /** 최대 50자. 생략 = 기존 값 유지, null = 지움 */
  fee?: string | null | undefined;
  /** 최종 결과 발표 예정일(안내용). 생략/null = 기존 값 유지 */
  finalResultScheduledAt?: string | null | undefined;
  /** 3단계 interview */
  hasInterview?: boolean | null | undefined;
  /** 최대 5장 */
  images?: Array<PostingImageInput> | null | undefined;
  /** 1분 이상 */
  interviewMinutes?: number | null | undefined;
  interviewTimeRanges?: Array<InterviewTimeRangeInput> | null | undefined;
  /** 1명 이상 */
  maxApplicantsPerInterview?: number | null | undefined;
  /** 1개 이상 */
  maxParallelInterviews?: number | null | undefined;
  /** 2단계 positions */
  noPosition?: boolean | null | undefined;
  positions?: Array<PositionInput> | null | undefined;
  /** 지원자 프로필 사진 필수 여부 */
  profilePhotoRequired?: boolean | null | undefined;
  questions?: Array<QuestionInput> | null | undefined;
  recruitEndAt?: string | null | undefined;
  recruitStartAt?: string | null | undefined;
  /** 최대 100자. 생략 = 기존 값 유지, null = 지움 */
  region?: string | null | undefined;
  /** 최대 20자. 생략 = 기존 값 유지, null = 지움 */
  semester?: string | null | undefined;
  /** 1단계 basic. 최대 100자 */
  title?: string | null | undefined;
};

/** 모집 중 공고 목록 필터. 같은 필터 안의 값은 OR, 필터끼리는 AND. null 또는 빈 배열이면 전체 */
export type PostingFilter = {
  /** 마감 3일 이내 */
  closingSoon?: boolean | null | undefined;
  /** 활동 분야. 단체 분야 중 하나라도 포함되면 표시 */
  fields?: Array<OrganizationField> | null | undefined;
  hasInterview?: boolean | null | undefined;
  keyword?: string | null | undefined;
  /** 활동 유형. CLUB = 동아리, ACADEMIC = 학회, STUDENT_COUNCIL = 학생회 */
  organizationTypes?: Array<OrganizationType> | null | undefined;
  schoolId?: string | number | null | undefined;
  /** 공고 범위. CAMPUS = 교내, UNION = 연합 */
  scopes?: Array<OrganizationScope> | null | undefined;
};

export type PostingImageInput = {
  /** 파일 업로드 URL 발급(purpose=POSTING_IMAGE)으로 받은 fileKey */
  fileKey: string;
  /** 대표 이미지(전체 공고 카드 썸네일)로 지정. 여러 장에 true를 보내면 COMMON_400, 하나도 없으면 안 고른 것으로 처리(안 고르면 첫 번째 사진) */
  isRepresentative?: boolean | null | undefined;
  sortOrder: number;
};

/** 목록 정렬 기준 */
export type PostingSort =
  /** 모집 마감 임박순 */
  | 'CLOSING_SOON'
  /** bumpedAt 최신순 (기본) */
  | 'LATEST'
  /** 조회수 많은 순 */
  | 'POPULAR';

/** 비면접 공고는 INTERVIEW 단계를 건너뜀 */
export type PostingStatus =
  | 'DOC_RESULT_NOTICE'
  | 'DOC_REVIEW'
  | 'DRAFT'
  | 'ENDED'
  | 'FINAL_RESULT'
  | 'INTERVIEW'
  | 'RECRUITING';

export type QuestionInput = {
  /** 최대 500자 */
  description?: string | null | undefined;
  /** TEXT 글자 수 제한, 1 이상 */
  maxLength?: number | null | undefined;
  options?: QuestionOptionsInput | null | undefined;
  /** null = 공통 문항. 2단계에서 먼저 저장된 Position의 id */
  positionId?: string | number | null | undefined;
  required: boolean;
  sortOrder: number;
  /** 최대 200자 */
  title: string;
  type: QuestionType;
};

/** 해당 유형 값만 채움 */
export type QuestionOptionsInput = {
  /** FILE_LINK 파일 업로드 받기. acceptFile/acceptLink 중 하나는 true여야 함 */
  acceptFile?: boolean | null | undefined;
  /** FILE_LINK URL 링크 받기 */
  acceptLink?: boolean | null | undefined;
  choices?: Array<string> | null | undefined;
  /** TABLE 열 이름. 활동 경험이면 켠 입력 항목 이름 */
  columns?: Array<string> | null | undefined;
  /** acceptFile이 true면 1개 이상 필요 */
  fileTypes?: Array<FileType> | null | undefined;
  /** 1 이상 */
  maxFiles?: number | null | undefined;
  /** 1 이상. 활동 경험 기본값은 3 */
  maxRows?: number | null | undefined;
};

export type QuestionType =
  | 'FILE_LINK'
  | 'MULTI_CHOICE'
  | 'SINGLE_CHOICE'
  /** 행 단위 입력. 활동 경험 문항도 별도 유형 없이 이걸로 표현함 (options.columns/maxRows 참고) */
  | 'TABLE'
  | 'TEXT';

export type ReportReason =
  | 'ETC'
  | 'EXCESSIVE_PERSONAL_INFO'
  | 'FALSE_INFO'
  | 'INAPPROPRIATE';

/** 미승인 단체 재등록 입력. 규칙은 CreateOrganizationInput과 같고 팀 사용 여부(noTeam)는 바꾸지 않음 */
export type ResubmitOrganizationInput = {
  councilLevel?: CouncilLevel | null | undefined;
  /** 지금 저장된 단체 메일과 같으면 다시 인증하지 않음. 바꾸면 새 메일을 verifyOrganizationEmail로 인증해야 함 */
  email: string;
  name: string;
  /** 파일 업로드 URL 발급(purpose=ORG_PROOF)으로 받은 fileKey */
  proofFileKey?: string | null | undefined;
  proofFileUrl?: string | null | undefined;
  proofLink?: string | null | undefined;
  schoolId?: string | number | null | undefined;
  scope: OrganizationScope;
  type: OrganizationType;
};

/** 관리자 심사 상태 (단체 등록, 학교 인증) */
export type ReviewStatus =
  | 'APPROVED'
  | 'PENDING'
  | 'REJECTED';

/** 로그인 후 이동할 홈 */
export type Role =
  | 'APPLICANT'
  | 'OPERATOR';

export type SaveDocEvaluationInput = {
  applicationId: string | number;
  /** 최대 300자 */
  memo?: string | null | undefined;
  opinion?: Opinion | null | undefined;
  /** posting.docScorePerQuestion = true일 때만 쓴다. 저장 버튼에서는 답변이 있는 문항의 점수가 필수이며 파일/링크 문항과 빈 답변은 제외한다. false이면 점수 범위, 소속, 중복을 검증하지 않고 저장하지 않는다 */
  scores?: Array<DocScoreInput> | null | undefined;
};

/** 학교 인증 메일을 worker가 실제로 보냈는지. requestSchoolEmailVerification의 true는 접수됐다는 뜻일 뿐이라 이 값으로 발송 결과를 확인함 */
export type SchoolEmailVerificationStatus =
  | 'FAILED'
  | 'PENDING'
  | 'SENT';

export type UpdateNotificationSettingsInput = {
  /** null이면 바꾸지 않음 */
  marketingAgreed?: boolean | null | undefined;
  notifyOperator: boolean;
  notifyResult: boolean;
  notifyScrap: boolean;
};

/** 단체 프로필 수정 입력. 단체명은 바꿀 수 없음 (관리자 문의). 키워드/분야/링크는 보낸 목록으로 전체 교체. 로고는 updateOrganizationLogo로 따로 바꿈 */
export type UpdateOrganizationInput = {
  description?: string | null | undefined;
  /** 단체 메일, 빈 문자열은 null로 저장 */
  email?: string | null | undefined;
  /** 학생회가 아니면 1개 이상 (reason FIELDS_REQUIRED), 학생회는 빈 목록 (reason FIELDS_NOT_ALLOWED) */
  fields: Array<OrganizationField>;
  /** 검색 키워드 1~10개, 중복은 하나로 합침 */
  keywords: Array<string>;
  /** SNS/웹사이트 주소 1~10개. 스킴이 없으면 https://를 붙이고 type은 호스트로 추정. 호스트가 없거나 http/https가 아니거나 https://를 붙여 500자를 넘으면 reason LINK_URL_INVALID */
  links: Array<string>;
  /** 한 줄 소개, 최대 40자 */
  tagline: string;
};

export type UpdateOrganizationLogoInput = {
  fileKey: string;
  organizationId: string | number;
};

/**
 * 마이페이지 프로필 수정 입력. null인 필드는 바꾸지 않음.
 * profileImageUrl/department/contactEmail은 빈 문자열을 보내면 값을 지움(profileImageUrl이 빈 문자열이면 기본 아바타로 초기화)
 */
export type UpdateProfileInput = {
  contactEmail?: string | null | undefined;
  department?: string | null | undefined;
  grade?: Grade | null | undefined;
  name?: string | null | undefined;
  /** 파일 업로드 URL 발급(POST /api/files/presigned-url, purpose=PROFILE_IMAGE)으로 받은 fileKey */
  profileImageUrl?: string | null | undefined;
};

export type MeQueryVariables = Exact<{ [key: string]: never; }>;


export type MeQuery = { me: { id: string, name: string, memberships: Array<{ role: MemberRole, organization: { id: string, name: string, logoUrl: string | null, reviewStatus: ReviewStatus } }> } };

export type MyAccountQueryVariables = Exact<{ [key: string]: never; }>;


export type MyAccountQuery = { me: { id: string, phone: string, name: string, profileImageUrl: string | null, school: { name: string } | null, schoolVerification: { schoolName: string | null, email: string | null, school: { name: string } | null } | null, memberships: Array<{ id: string, role: MemberRole, organization: { id: string, name: string, logoUrl: string | null }, team: { name: string } | null }>, notificationSettings: { notifyResult: boolean, notifyScrap: boolean, notifyOperator: boolean, marketingAgreed: boolean } } };

export type UpdateNotificationSettingsMutationVariables = Exact<{
  input: UpdateNotificationSettingsInput;
}>;


export type UpdateNotificationSettingsMutation = { updateNotificationSettings: { notifyResult: boolean, notifyScrap: boolean, notifyOperator: boolean, marketingAgreed: boolean } };

export type UpdateProfileMutationVariables = Exact<{
  input: UpdateProfileInput;
}>;


export type UpdateProfileMutation = { updateProfile: { id: string, phone: string, name: string, profileImageUrl: string | null, school: { name: string } | null, schoolVerification: { schoolName: string | null, email: string | null, school: { name: string } | null } | null, memberships: Array<{ id: string, role: MemberRole, organization: { id: string, name: string, logoUrl: string | null }, team: { name: string } | null }>, notificationSettings: { notifyResult: boolean, notifyScrap: boolean, notifyOperator: boolean, marketingAgreed: boolean } } };

export type RequestPhoneChangeMutationVariables = Exact<{
  newPhone: string;
}>;


export type RequestPhoneChangeMutation = { requestPhoneChange: boolean };

export type VerifyPhoneChangeMutationVariables = Exact<{
  newPhone: string;
  code: string;
}>;


export type VerifyPhoneChangeMutation = { verifyPhoneChange: boolean };

export type ChangePasswordMutationVariables = Exact<{
  input: ChangePasswordInput;
}>;


export type ChangePasswordMutation = { changePassword: boolean };

export type MyAccountFieldsFragment = { id: string, phone: string, name: string, profileImageUrl: string | null, school: { name: string } | null, schoolVerification: { schoolName: string | null, email: string | null, school: { name: string } | null } | null, memberships: Array<{ id: string, role: MemberRole, organization: { id: string, name: string, logoUrl: string | null }, team: { name: string } | null }>, notificationSettings: { notifyResult: boolean, notifyScrap: boolean, notifyOperator: boolean, marketingAgreed: boolean } };

export type WithdrawMutationVariables = Exact<{ [key: string]: never; }>;


export type WithdrawMutation = { withdraw: boolean };

export type SchoolsQueryVariables = Exact<{
  keyword?: string | null | undefined;
}>;


export type SchoolsQuery = { schools: Array<{ id: string, name: string, emailDomain: string | null }> };

export type SchoolEmailVerificationStatusQueryVariables = Exact<{
  email: string;
}>;


export type SchoolEmailVerificationStatusQuery = { schoolEmailVerificationStatus: SchoolEmailVerificationStatus | null };

export type RequestSchoolEmailVerificationMutationVariables = Exact<{
  email: string;
}>;


export type RequestSchoolEmailVerificationMutation = { requestSchoolEmailVerification: boolean };

export type VerifySchoolEmailMutationVariables = Exact<{
  email: string;
  code: string;
}>;


export type VerifySchoolEmailMutation = { verifySchoolEmail: boolean };

export type RequestPhoneVerificationMutationVariables = Exact<{
  phone: string;
}>;


export type RequestPhoneVerificationMutation = { requestPhoneVerification: boolean };

export type VerifyPhoneMutationVariables = Exact<{
  phone: string;
  code: string;
}>;


export type VerifyPhoneMutation = { verifyPhone: boolean };

export type NotificationsQueryVariables = Exact<{
  role?: Role | null | undefined;
  page?: number | null | undefined;
  size?: number | null | undefined;
}>;


export type NotificationsQuery = { notifications: Array<{ id: string, type: NotificationType, title: string, linkUrl: string | null, isRead: boolean, createdAt: string, organization: { name: string } | null }> };

export type NotificationUnreadCountsQueryVariables = Exact<{ [key: string]: never; }>;


export type NotificationUnreadCountsQuery = { organizer: Array<{ id: string, unreadCount: number }>, applicant: Array<{ id: string, unreadCount: number }> };

export type MarkNotificationsReadMutationVariables = Exact<{
  ids: Array<string | number> | string | number;
}>;


export type MarkNotificationsReadMutation = { markNotificationsRead: boolean };

export type OrganizationMembersQueryVariables = Exact<{
  organizationId: string | number;
}>;


export type OrganizationMembersQuery = { members: Array<{ id: string, role: MemberRole, createdAt: string, user: { id: string, name: string }, team: { name: string } | null }> };

export type OrganizationProfileFieldsFragment = { id: string, name: string, type: OrganizationType, scope: OrganizationScope, reviewStatus: ReviewStatus, logoUrl: string | null, tagline: string | null, description: string | null, email: string | null, fields: Array<OrganizationField>, keywords: Array<string>, school: { name: string } | null, links: Array<{ id: string, url: string }> };

export type OrganizationProfileQueryVariables = Exact<{
  id: string | number;
}>;


export type OrganizationProfileQuery = { organization: { id: string, name: string, type: OrganizationType, scope: OrganizationScope, reviewStatus: ReviewStatus, logoUrl: string | null, tagline: string | null, description: string | null, email: string | null, fields: Array<OrganizationField>, keywords: Array<string>, school: { name: string } | null, links: Array<{ id: string, url: string }> } };

export type UpdateOrganizationMutationVariables = Exact<{
  id: string | number;
  input: UpdateOrganizationInput;
}>;


export type UpdateOrganizationMutation = { updateOrganization: { id: string, name: string, type: OrganizationType, scope: OrganizationScope, reviewStatus: ReviewStatus, logoUrl: string | null, tagline: string | null, description: string | null, email: string | null, fields: Array<OrganizationField>, keywords: Array<string>, school: { name: string } | null, links: Array<{ id: string, url: string }> } };

export type UpdateOrganizationLogoMutationVariables = Exact<{
  input: UpdateOrganizationLogoInput;
}>;


export type UpdateOrganizationLogoMutation = { updateOrganizationLogo: { id: string, name: string, type: OrganizationType, scope: OrganizationScope, reviewStatus: ReviewStatus, logoUrl: string | null, tagline: string | null, description: string | null, email: string | null, fields: Array<OrganizationField>, keywords: Array<string>, school: { name: string } | null, links: Array<{ id: string, url: string }> } };

export type KeywordSuggestionsQueryVariables = Exact<{
  prefix: string;
}>;


export type KeywordSuggestionsQuery = { keywordSuggestions: Array<string> };

export type RegisterOrganizationSchoolQueryVariables = Exact<{ [key: string]: never; }>;


export type RegisterOrganizationSchoolQuery = { me: { school: { id: string, name: string } | null } };

export type RequestOrganizationEmailVerificationMutationVariables = Exact<{
  email: string;
}>;


export type RequestOrganizationEmailVerificationMutation = { requestOrganizationEmailVerification: boolean };

export type VerifyOrganizationEmailMutationVariables = Exact<{
  email: string;
  code: string;
}>;


export type VerifyOrganizationEmailMutation = { verifyOrganizationEmail: boolean };

export type CreateOrganizationMutationVariables = Exact<{
  input: CreateOrganizationInput;
}>;


export type CreateOrganizationMutation = { createOrganization: { id: string, reviewStatus: ReviewStatus } };

export type ResubmitOrganizationMutationVariables = Exact<{
  id: string | number;
  input: ResubmitOrganizationInput;
}>;


export type ResubmitOrganizationMutation = { resubmitOrganization: { id: string, reviewStatus: ReviewStatus } };

export type OrganizationNameAvailableQueryVariables = Exact<{
  name: string;
}>;


export type OrganizationNameAvailableQuery = { organizationNameAvailable: boolean };

export type MyOrganizationReviewsQueryVariables = Exact<{ [key: string]: never; }>;


export type MyOrganizationReviewsQuery = { me: { memberships: Array<{ role: MemberRole, organization: { id: string, name: string, type: OrganizationType, scope: OrganizationScope, email: string | null, reviewStatus: ReviewStatus, rejectReason: string | null, proofLink: string | null, proofFileUrl: string | null, createdAt: string, school: { name: string } | null } }> } };

export type OrganizationApprovalNoticeQueryVariables = Exact<{
  id: string | number;
}>;


export type OrganizationApprovalNoticeQuery = { organization: { id: string, approvalNoticeSeenAt: string | null } };

export type MarkApprovalNoticeSeenMutationVariables = Exact<{
  organizationId: string | number;
}>;


export type MarkApprovalNoticeSeenMutation = { markApprovalNoticeSeen: { id: string, approvalNoticeSeenAt: string | null } };

export type OrganizationOpeningQueryVariables = Exact<{
  id: string | number;
}>;


export type OrganizationOpeningQuery = { organization: { id: string, name: string, trialEndsAt: string | null } };

export type ReportPostingMutationVariables = Exact<{
  postingId: string | number;
  reason: ReportReason;
  detail?: string | null | undefined;
}>;


export type ReportPostingMutation = { reportPosting: boolean };

export type PostingsQueryVariables = Exact<{
  filter?: PostingFilter | null | undefined;
  sort?: PostingSort | null | undefined;
  page?: number | null | undefined;
  size?: number | null | undefined;
}>;


export type PostingsQuery = { postings: { totalCount: number, items: Array<{ id: string, title: string, thumbnailUrl: string | null, recruitEndAt: string, organization: { name: string, type: OrganizationType }, positions: Array<{ id: string, name: string, sortOrder: number }> }> } };

export type PostingCountQueryVariables = Exact<{
  filter?: PostingFilter | null | undefined;
}>;


export type PostingCountQuery = { postings: { totalCount: number } };

export type PostingQueryVariables = Exact<{
  id: string | number;
}>;


export type PostingQuery = { posting: { id: string, title: string, content: string | null, noPosition: boolean, hasInterview: boolean, allowEnrolled: boolean, allowOnLeave: boolean, eligibilityNote: string | null, region: string | null, fee: string | null, recruitStartAt: string | null, recruitEndAt: string | null, docResultScheduledAt: string | null, finalResultScheduledAt: string | null, images: Array<{ url: string, isRepresentative: boolean, sortOrder: number }>, positions: Array<{ id: string, name: string, sortOrder: number }>, questions: Array<{ id: string, title: string, sortOrder: number, position: { id: string } | null }>, interviewTimeRanges: Array<{ date: string }>, organization: { name: string, type: OrganizationType, logoUrl: string | null, tagline: string | null, keywords: Array<string>, fields: Array<OrganizationField>, links: Array<{ id: string, url: string }> } } };

export type ManagedPostingFieldsFragment = { id: string, title: string, status: PostingStatus, hasInterview: boolean, publishedAt: string | null, recruitEndAt: string | null, docResultConfirmedAt: string | null, docResultScheduledAt: string | null, finalResultScheduledAt: string | null };

export type OrganizationPostingsQueryVariables = Exact<{
  organizationId: string | number;
  status?: Array<PostingStatus> | PostingStatus | null | undefined;
}>;


export type OrganizationPostingsQuery = { organizationPostings: { postings: Array<{ id: string, title: string, status: PostingStatus, hasInterview: boolean, publishedAt: string | null, recruitEndAt: string | null, docResultConfirmedAt: string | null, docResultScheduledAt: string | null, finalResultScheduledAt: string | null }> } };

export type ManagedPostingSummaryQueryVariables = Exact<{
  organizationId: string | number;
}>;


export type ManagedPostingSummaryQuery = { organization: { id: string, upCredits: number } };

export type PostingTabCountsQueryVariables = Exact<{
  organizationId: string | number;
  published: Array<PostingStatus> | PostingStatus;
  draft: Array<PostingStatus> | PostingStatus;
  closed: Array<PostingStatus> | PostingStatus;
}>;


export type PostingTabCountsQuery = { published: { totalCount: number }, draft: { totalCount: number }, closed: { totalCount: number } };

export type ManagedPostingDetailQueryVariables = Exact<{
  id: string | number;
}>;


export type ManagedPostingDetailQuery = { posting: { status: PostingStatus, id: string, title: string, content: string | null, noPosition: boolean, hasInterview: boolean, allowEnrolled: boolean, allowOnLeave: boolean, eligibilityNote: string | null, region: string | null, fee: string | null, recruitStartAt: string | null, recruitEndAt: string | null, docResultScheduledAt: string | null, finalResultScheduledAt: string | null, organization: { id: string, name: string, type: OrganizationType, logoUrl: string | null, tagline: string | null, keywords: Array<string>, fields: Array<OrganizationField>, links: Array<{ id: string, url: string }> }, images: Array<{ url: string, isRepresentative: boolean, sortOrder: number }>, positions: Array<{ id: string, name: string, sortOrder: number }>, questions: Array<{ id: string, title: string, sortOrder: number, position: { id: string } | null }>, interviewTimeRanges: Array<{ date: string }> } };

export type SendNoticeMutationVariables = Exact<{
  postingId: string | number;
  recipientType: NoticeRecipientType;
  subject: string;
  body: string;
}>;


export type SendNoticeMutation = { sendNotice: { id: string } };

export type BumpPostingMutationVariables = Exact<{
  id: string | number;
}>;


export type BumpPostingMutation = { bumpPosting: { id: string, bumpRank: number | null } };

export type DeletePostingMutationVariables = Exact<{
  id: string | number;
}>;


export type DeletePostingMutation = { deletePosting: boolean };

export type PostingDraftFieldsFragment = { id: string, status: PostingStatus, hasInterview: boolean, updatedAt: string, title: string, region: string | null, fee: string | null, allowEnrolled: boolean, allowOnLeave: boolean, eligibilityNote: string | null, content: string | null, recruitStartAt: string | null, recruitEndAt: string | null, docResultScheduledAt: string | null, finalResultScheduledAt: string | null, activityStartedOn: string | null, activityEndedOn: string | null, noPosition: boolean, profilePhotoRequired: boolean, interviewMinutes: number | null, breakMinutes: number | null, maxApplicantsPerInterview: number | null, maxParallelInterviews: number | null, organization: { id: string }, images: Array<{ id: string, url: string, isRepresentative: boolean, sortOrder: number }>, positions: Array<{ id: string, name: string, sortOrder: number }>, questions: Array<{ id: string, type: QuestionType, title: string, description: string | null, required: boolean, maxLength: number | null, sortOrder: number, position: { id: string } | null, options: { columns: Array<string> | null, maxRows: number | null, acceptFile: boolean | null, acceptLink: boolean | null, fileTypes: Array<FileType> | null } | null }>, interviewTimeRanges: Array<{ id: string, date: string, startTime: string, endTime: string }> };

export type PostingDraftQueryVariables = Exact<{
  id: string | number;
}>;


export type PostingDraftQuery = { posting: { id: string, status: PostingStatus, hasInterview: boolean, updatedAt: string, title: string, region: string | null, fee: string | null, allowEnrolled: boolean, allowOnLeave: boolean, eligibilityNote: string | null, content: string | null, recruitStartAt: string | null, recruitEndAt: string | null, docResultScheduledAt: string | null, finalResultScheduledAt: string | null, activityStartedOn: string | null, activityEndedOn: string | null, noPosition: boolean, profilePhotoRequired: boolean, interviewMinutes: number | null, breakMinutes: number | null, maxApplicantsPerInterview: number | null, maxParallelInterviews: number | null, organization: { id: string }, images: Array<{ id: string, url: string, isRepresentative: boolean, sortOrder: number }>, positions: Array<{ id: string, name: string, sortOrder: number }>, questions: Array<{ id: string, type: QuestionType, title: string, description: string | null, required: boolean, maxLength: number | null, sortOrder: number, position: { id: string } | null, options: { columns: Array<string> | null, maxRows: number | null, acceptFile: boolean | null, acceptLink: boolean | null, fileTypes: Array<FileType> | null } | null }>, interviewTimeRanges: Array<{ id: string, date: string, startTime: string, endTime: string }> } };

export type SavePostingDraftMutationVariables = Exact<{
  organizationId: string | number;
  id?: string | number | null | undefined;
  input: PostingDraftInput;
}>;


export type SavePostingDraftMutation = { savePostingDraft: { id: string, status: PostingStatus, hasInterview: boolean, updatedAt: string, title: string, region: string | null, fee: string | null, allowEnrolled: boolean, allowOnLeave: boolean, eligibilityNote: string | null, content: string | null, recruitStartAt: string | null, recruitEndAt: string | null, docResultScheduledAt: string | null, finalResultScheduledAt: string | null, activityStartedOn: string | null, activityEndedOn: string | null, noPosition: boolean, profilePhotoRequired: boolean, interviewMinutes: number | null, breakMinutes: number | null, maxApplicantsPerInterview: number | null, maxParallelInterviews: number | null, organization: { id: string }, images: Array<{ id: string, url: string, isRepresentative: boolean, sortOrder: number }>, positions: Array<{ id: string, name: string, sortOrder: number }>, questions: Array<{ id: string, type: QuestionType, title: string, description: string | null, required: boolean, maxLength: number | null, sortOrder: number, position: { id: string } | null, options: { columns: Array<string> | null, maxRows: number | null, acceptFile: boolean | null, acceptLink: boolean | null, fileTypes: Array<FileType> | null } | null }>, interviewTimeRanges: Array<{ id: string, date: string, startTime: string, endTime: string }> } };

export type UpdatePostingMutationVariables = Exact<{
  id: string | number;
  input: PostingDraftInput;
}>;


export type UpdatePostingMutation = { updatePosting: { id: string, status: PostingStatus, hasInterview: boolean, updatedAt: string, title: string, region: string | null, fee: string | null, allowEnrolled: boolean, allowOnLeave: boolean, eligibilityNote: string | null, content: string | null, recruitStartAt: string | null, recruitEndAt: string | null, docResultScheduledAt: string | null, finalResultScheduledAt: string | null, activityStartedOn: string | null, activityEndedOn: string | null, noPosition: boolean, profilePhotoRequired: boolean, interviewMinutes: number | null, breakMinutes: number | null, maxApplicantsPerInterview: number | null, maxParallelInterviews: number | null, organization: { id: string }, images: Array<{ id: string, url: string, isRepresentative: boolean, sortOrder: number }>, positions: Array<{ id: string, name: string, sortOrder: number }>, questions: Array<{ id: string, type: QuestionType, title: string, description: string | null, required: boolean, maxLength: number | null, sortOrder: number, position: { id: string } | null, options: { columns: Array<string> | null, maxRows: number | null, acceptFile: boolean | null, acceptLink: boolean | null, fileTypes: Array<FileType> | null } | null }>, interviewTimeRanges: Array<{ id: string, date: string, startTime: string, endTime: string }> } };

export type PublishPostingMutationVariables = Exact<{
  id: string | number;
}>;


export type PublishPostingMutation = { publishPosting: { id: string, status: PostingStatus } };

export type PostingDetailFieldsFragment = { id: string, title: string, content: string | null, noPosition: boolean, hasInterview: boolean, allowEnrolled: boolean, allowOnLeave: boolean, eligibilityNote: string | null, region: string | null, fee: string | null, recruitStartAt: string | null, recruitEndAt: string | null, docResultScheduledAt: string | null, finalResultScheduledAt: string | null, images: Array<{ url: string, isRepresentative: boolean, sortOrder: number }>, positions: Array<{ id: string, name: string, sortOrder: number }>, questions: Array<{ id: string, title: string, sortOrder: number, position: { id: string } | null }>, interviewTimeRanges: Array<{ date: string }>, organization: { name: string, type: OrganizationType, logoUrl: string | null, tagline: string | null, keywords: Array<string>, fields: Array<OrganizationField>, links: Array<{ id: string, url: string }> } };

export type PostingApplicationFormQueryVariables = Exact<{
  id: string | number;
}>;


export type PostingApplicationFormQuery = { posting: { id: string, title: string, noPosition: boolean, hasInterview: boolean, interviewMinutes: number | null, breakMinutes: number | null, profilePhotoRequired: boolean, positions: Array<{ id: string, name: string, sortOrder: number }>, questions: Array<{ id: string, type: QuestionType, title: string, description: string | null, required: boolean, maxLength: number | null, sortOrder: number, options: { columns: Array<string> | null, maxRows: number | null, acceptFile: boolean | null, acceptLink: boolean | null, fileTypes: Array<FileType> | null } | null, position: { id: string } | null }>, interviewTimeRanges: Array<{ date: string, startTime: string, endTime: string, closedSlots: Array<string>, position: { id: string } | null }> } };

export type SaveApplicationDraftMutationVariables = Exact<{
  postingId: string | number;
  input: ApplicationInput;
}>;


export type SaveApplicationDraftMutation = { saveApplicationDraft: { id: string, updatedAt: string } };

export type SubmitApplicationMutationVariables = Exact<{
  id: string | number;
}>;


export type SubmitApplicationMutation = { submitApplication: { id: string } };

export type PostingMyApplicationsQueryVariables = Exact<{ [key: string]: never; }>;


export type PostingMyApplicationsQuery = { myApplications: Array<{ id: string, submittedAt: string | null, updatedAt: string, department: string | null, grade: Grade | null, profileImageUrl: string | null, profileImageFileKey: string | null, availableTimes: Array<string>, posting: { id: string }, position: { id: string } | null, answers: Array<{ content: string | null, question: { id: string }, attachments: Array<{ type: AttachmentType, url: string, fileKey: string | null, fileName: string | null, size: number | null }> }> }> };

export type ApplicantProfileQueryVariables = Exact<{ [key: string]: never; }>;


export type ApplicantProfileQuery = { me: { id: string, name: string, phone: string, profileImageUrl: string | null, profileImageFileKey: string | null, schoolEmail: string | null, school: { name: string } | null } };

export type SubmittedApplicationQueryVariables = Exact<{
  id: string | number;
}>;


export type SubmittedApplicationQuery = { application: { id: string, submittedAt: string | null, availableTimes: Array<string>, position: { id: string, name: string } | null, posting: { id: string, title: string, questions: Array<{ id: string, type: QuestionType, title: string, description: string | null, required: boolean, maxLength: number | null, sortOrder: number, options: { columns: Array<string> | null } | null, position: { id: string } | null }> }, answers: Array<{ id: string, content: string | null, question: { id: string }, attachments: Array<{ id: string, type: AttachmentType, url: string, fileName: string | null, size: number | null }> }> } };

export type MyApplicationsQueryVariables = Exact<{ [key: string]: never; }>;


export type MyApplicationsQuery = { myApplications: Array<{ id: string, status: ApplicationStatus, submittedAt: string | null, docResult: DocResult, finalResult: FinalResult, position: { id: string, name: string } | null, posting: { id: string, title: string, status: PostingStatus, hasInterview: boolean, docResultScheduledAt: string | null, finalResultScheduledAt: string | null, organization: { name: string } } }> };

export type RecruitmentPostingQueryVariables = Exact<{
  id: string | number;
}>;


export type RecruitmentPostingQuery = { posting: { id: string, title: string, status: PostingStatus, recruitEndAt: string | null, docResultScheduledAt: string | null, finalResultScheduledAt: string | null, hasInterview: boolean, noPosition: boolean, docResultConfirmedAt: string | null, docScorePerQuestion: boolean | null } };

export type PostingApplicationsQueryVariables = Exact<{
  postingId: string | number;
  positionId?: string | number | null | undefined;
  keyword?: string | null | undefined;
  sort?: ApplicationSort | null | undefined;
  page?: number | null | undefined;
}>;


export type PostingApplicationsQuery = { postingApplications: { totalCount: number, page: number, totalPages: number, rows: Array<{ docResult: DocResult, finalResult: FinalResult, application: { id: string, user: { name: string }, position: { name: string } | null } }>, positionCounts: Array<{ count: number, position: { id: string, name: string } }> } };

export type DocEvaluationApplicationsQueryVariables = Exact<{
  postingId: string | number;
  tab?: DocEvaluationTab | null | undefined;
  positionIds?: Array<string | number> | string | number | null | undefined;
  keyword?: string | null | undefined;
  sort?: ApplicationSort | null | undefined;
  page?: number | null | undefined;
}>;


export type DocEvaluationApplicationsQuery = { docEvaluationApplications: { totalCount: number, page: number, totalPages: number, rows: Array<{ myEvaluationStatus: MyDocEvaluationStatus, application: { id: string, submittedAt: string | null, user: { name: string }, position: { name: string } | null } }>, tabCounts: { all: number, notEvaluated: number, evaluated: number }, positionCounts: Array<{ count: number, position: { id: string, name: string } }> } };

export type DocEvaluationApplicationChipsQueryVariables = Exact<{
  postingId: string | number;
}>;


export type DocEvaluationApplicationChipsQuery = { docEvaluationApplicationChips: Array<{ myEvaluationStatus: MyDocEvaluationStatus, application: { id: string, user: { name: string } } }> };

export type DocEvaluationApplicationDetailQueryVariables = Exact<{
  id: string | number;
}>;


export type DocEvaluationApplicationDetailQuery = { application: { id: string, department: string | null, grade: Grade | null, profileImageUrl: string | null, profileSnapshot: unknown, availableTimes: Array<string>, user: { name: string }, position: { id: string, name: string } | null, answers: Array<{ id: string, content: string | null, question: { id: string, type: QuestionType, title: string, description: string | null, required: boolean, maxLength: number | null, sortOrder: number }, attachments: Array<{ id: string, type: AttachmentType, url: string, fileName: string | null }> }> } };

export type PostingQuestionsQueryVariables = Exact<{
  id: string | number;
}>;


export type PostingQuestionsQuery = { posting: { id: string, questions: Array<{ id: string, type: QuestionType, title: string, description: string | null, required: boolean, maxLength: number | null, sortOrder: number, position: { id: string } | null, options: { columns: Array<string> | null } | null }> } };

export type MyDocEvaluationQueryVariables = Exact<{
  applicationId: string | number;
}>;


export type MyDocEvaluationQuery = { myDocEvaluation: { id: string, status: DocEvaluationStatus, opinion: Opinion | null, memo: string | null, updatedAt: string, scores: Array<{ score: number, question: { id: string } }> } | null };

export type SaveDocEvaluationMutationVariables = Exact<{
  input: SaveDocEvaluationInput;
  submit: boolean;
}>;


export type SaveDocEvaluationMutation = { saveDocEvaluation: { remainingCount: number, nextUnevaluatedApplicationId: string | null, evaluation: { id: string, status: DocEvaluationStatus, opinion: Opinion | null, memo: string | null, updatedAt: string, scores: Array<{ score: number, question: { id: string } }> } } };

export type MyDocEvaluationFieldsFragment = { id: string, status: DocEvaluationStatus, opinion: Opinion | null, memo: string | null, updatedAt: string, scores: Array<{ score: number, question: { id: string } }> };

export type DocEvaluationSummaryQueryVariables = Exact<{
  postingId: string | number;
  tab?: DocResultTab | null | undefined;
  positionIds?: Array<string | number> | string | number | null | undefined;
  keyword?: string | null | undefined;
  sort?: DocSummarySort | null | undefined;
  page?: number | null | undefined;
}>;


export type DocEvaluationSummaryQuery = { docEvaluationSummary: { page: number, totalPages: number, rows: Array<{ docResult: DocResult, rank: number | null, averageScore: number | null, evaluationComplete: boolean, application: { id: string, user: { name: string }, position: { id: string, name: string } | null }, opinionCounts: { pass: number, hold: number, fail: number, notEvaluated: number } }>, tabCounts: { all: number, pass: number, hold: number, fail: number }, positionCounts: Array<{ count: number, position: { id: string, name: string } }>, summary: { totalCount: number, evaluatedCount: number, holdCount: number, passCount: number, failCount: number, allEvaluated: boolean, pendingCount: number, canConfirm: boolean } } };

export type SetDocResultMutationVariables = Exact<{
  applicationId: string | number;
  result: DocResult;
}>;


export type SetDocResultMutation = { setDocResult: { docResult: DocResult, application: { id: string } } };

export type ConfirmDocResultMutationVariables = Exact<{
  postingId: string | number;
}>;


export type ConfirmDocResultMutation = { confirmDocResult: { posting: { id: string, docResultConfirmedAt: string | null } } };

export type ResultMessagesQueryVariables = Exact<{
  postingId: string | number;
  type: MessageType;
}>;


export type ResultMessagesQuery = { resultMessages: { posting: { id: string, organization: { name: string }, interviewTimeRanges: Array<{ date: string }> }, pass: { variables: Array<MessageVariable>, recipientCount: number, sendableCount: number, processedCount: number, deliveredCount: number, failedCount: number, message: { id: string, status: MessageStatus, subject: string, body: string } | null, recipients: Array<{ email: string | null, emailWarning: EmailWarning | null, suggestedDomain: string | null, application: { id: string, user: { name: string }, position: { name: string } | null }, interview: { startAt: string, location: string | null } | null, delivery: { status: MessageDeliveryStatus, failReason: string | null } | null }> }, fail: { variables: Array<MessageVariable>, recipientCount: number, sendableCount: number, processedCount: number, deliveredCount: number, failedCount: number, message: { id: string, status: MessageStatus, subject: string, body: string } | null, recipients: Array<{ email: string | null, emailWarning: EmailWarning | null, suggestedDomain: string | null, application: { id: string, user: { name: string }, position: { name: string } | null }, interview: { startAt: string, location: string | null } | null, delivery: { status: MessageDeliveryStatus, failReason: string | null } | null }> } } };

export type ResultMessageProgressQueryVariables = Exact<{
  postingId: string | number;
  type: MessageType;
}>;


export type ResultMessageProgressQuery = { resultMessages: { pass: { processedCount: number, deliveredCount: number, failedCount: number, message: { id: string, status: MessageStatus } | null }, fail: { processedCount: number, deliveredCount: number, failedCount: number, message: { id: string, status: MessageStatus } | null } } };

export type ResultMessageProgressFieldsFragment = { processedCount: number, deliveredCount: number, failedCount: number, message: { id: string, status: MessageStatus } | null };

export type SaveMessageMutationVariables = Exact<{
  postingId: string | number;
  type: MessageType;
  target: MessageTarget;
  subject: string;
  body: string;
}>;


export type SaveMessageMutation = { saveMessage: { id: string, status: MessageStatus, subject: string, body: string } };

export type SendMessagesMutationVariables = Exact<{
  postingId: string | number;
  type: MessageType;
  targets: Array<MessageTarget> | MessageTarget;
}>;


export type SendMessagesMutation = { sendMessages: { posting: { id: string, organization: { name: string }, interviewTimeRanges: Array<{ date: string }> }, pass: { variables: Array<MessageVariable>, recipientCount: number, sendableCount: number, processedCount: number, deliveredCount: number, failedCount: number, message: { id: string, status: MessageStatus, subject: string, body: string } | null, recipients: Array<{ email: string | null, emailWarning: EmailWarning | null, suggestedDomain: string | null, application: { id: string, user: { name: string }, position: { name: string } | null }, interview: { startAt: string, location: string | null } | null, delivery: { status: MessageDeliveryStatus, failReason: string | null } | null }> }, fail: { variables: Array<MessageVariable>, recipientCount: number, sendableCount: number, processedCount: number, deliveredCount: number, failedCount: number, message: { id: string, status: MessageStatus, subject: string, body: string } | null, recipients: Array<{ email: string | null, emailWarning: EmailWarning | null, suggestedDomain: string | null, application: { id: string, user: { name: string }, position: { name: string } | null }, interview: { startAt: string, location: string | null } | null, delivery: { status: MessageDeliveryStatus, failReason: string | null } | null }> } } };

export type ResultMessagesFieldsFragment = { posting: { id: string, organization: { name: string }, interviewTimeRanges: Array<{ date: string }> }, pass: { variables: Array<MessageVariable>, recipientCount: number, sendableCount: number, processedCount: number, deliveredCount: number, failedCount: number, message: { id: string, status: MessageStatus, subject: string, body: string } | null, recipients: Array<{ email: string | null, emailWarning: EmailWarning | null, suggestedDomain: string | null, application: { id: string, user: { name: string }, position: { name: string } | null }, interview: { startAt: string, location: string | null } | null, delivery: { status: MessageDeliveryStatus, failReason: string | null } | null }> }, fail: { variables: Array<MessageVariable>, recipientCount: number, sendableCount: number, processedCount: number, deliveredCount: number, failedCount: number, message: { id: string, status: MessageStatus, subject: string, body: string } | null, recipients: Array<{ email: string | null, emailWarning: EmailWarning | null, suggestedDomain: string | null, application: { id: string, user: { name: string }, position: { name: string } | null }, interview: { startAt: string, location: string | null } | null, delivery: { status: MessageDeliveryStatus, failReason: string | null } | null }> } };

export type ResultMessagePanelFieldsFragment = { variables: Array<MessageVariable>, recipientCount: number, sendableCount: number, processedCount: number, deliveredCount: number, failedCount: number, message: { id: string, status: MessageStatus, subject: string, body: string } | null, recipients: Array<{ email: string | null, emailWarning: EmailWarning | null, suggestedDomain: string | null, application: { id: string, user: { name: string }, position: { name: string } | null }, interview: { startAt: string, location: string | null } | null, delivery: { status: MessageDeliveryStatus, failReason: string | null } | null }> };

export type ResultMessageFieldsFragment = { id: string, status: MessageStatus, subject: string, body: string };

export type ResultMessageRecipientFieldsFragment = { email: string | null, emailWarning: EmailWarning | null, suggestedDomain: string | null, application: { id: string, user: { name: string }, position: { name: string } | null }, interview: { startAt: string, location: string | null } | null, delivery: { status: MessageDeliveryStatus, failReason: string | null } | null };

export type InterviewTimetablePostingQueryVariables = Exact<{
  id: string | number;
}>;


export type InterviewTimetablePostingQuery = { posting: { id: string, interviewMinutes: number | null, breakMinutes: number | null, organization: { id: string } } };

export type TimetableInterviewersQueryVariables = Exact<{
  organizationId: string | number;
}>;


export type TimetableInterviewersQuery = { members: Array<{ id: string, role: MemberRole, user: { name: string }, team: { name: string } | null }> };

export type InterviewTimetableQueryVariables = Exact<{
  postingId: string | number;
}>;


export type InterviewTimetableQuery = { interviewTimetable: { confirmedAt: string | null, editing: boolean, trackCount: number, slots: Array<{ startAt: string }>, interviews: Array<{ id: string, startAt: string, track: number, location: string | null, applicants: Array<{ id: string, availableTimes: Array<string>, user: { name: string }, position: { name: string } | null }>, interviewers: Array<{ id: string }> }>, unassignedApplicants: Array<{ id: string, availableTimes: Array<string>, user: { name: string }, position: { name: string } | null }> } };

export type GenerateInterviewTimetableMutationVariables = Exact<{
  postingId: string | number;
}>;


export type GenerateInterviewTimetableMutation = { generateInterviewTimetable: { confirmedAt: string | null, editing: boolean, trackCount: number, slots: Array<{ startAt: string }>, interviews: Array<{ id: string, startAt: string, track: number, location: string | null, applicants: Array<{ id: string, availableTimes: Array<string>, user: { name: string }, position: { name: string } | null }>, interviewers: Array<{ id: string }> }>, unassignedApplicants: Array<{ id: string, availableTimes: Array<string>, user: { name: string }, position: { name: string } | null }> } };

export type AddInterviewTrackMutationVariables = Exact<{
  postingId: string | number;
}>;


export type AddInterviewTrackMutation = { addInterviewTrack: { confirmedAt: string | null, editing: boolean, trackCount: number, slots: Array<{ startAt: string }>, interviews: Array<{ id: string, startAt: string, track: number, location: string | null, applicants: Array<{ id: string, availableTimes: Array<string>, user: { name: string }, position: { name: string } | null }>, interviewers: Array<{ id: string }> }>, unassignedApplicants: Array<{ id: string, availableTimes: Array<string>, user: { name: string }, position: { name: string } | null }> } };

export type UpdateInterviewMutationVariables = Exact<{
  postingId: string | number;
  input: InterviewInput;
}>;


export type UpdateInterviewMutation = { updateInterview: { confirmedAt: string | null, editing: boolean, trackCount: number, slots: Array<{ startAt: string }>, interviews: Array<{ id: string, startAt: string, track: number, location: string | null, applicants: Array<{ id: string, availableTimes: Array<string>, user: { name: string }, position: { name: string } | null }>, interviewers: Array<{ id: string }> }>, unassignedApplicants: Array<{ id: string, availableTimes: Array<string>, user: { name: string }, position: { name: string } | null }> } };

export type StartInterviewTimetableEditMutationVariables = Exact<{
  postingId: string | number;
}>;


export type StartInterviewTimetableEditMutation = { startInterviewTimetableEdit: { confirmedAt: string | null, editing: boolean, trackCount: number, slots: Array<{ startAt: string }>, interviews: Array<{ id: string, startAt: string, track: number, location: string | null, applicants: Array<{ id: string, availableTimes: Array<string>, user: { name: string }, position: { name: string } | null }>, interviewers: Array<{ id: string }> }>, unassignedApplicants: Array<{ id: string, availableTimes: Array<string>, user: { name: string }, position: { name: string } | null }> } };

export type CancelInterviewTimetableEditMutationVariables = Exact<{
  postingId: string | number;
}>;


export type CancelInterviewTimetableEditMutation = { cancelInterviewTimetableEdit: { confirmedAt: string | null, editing: boolean, trackCount: number, slots: Array<{ startAt: string }>, interviews: Array<{ id: string, startAt: string, track: number, location: string | null, applicants: Array<{ id: string, availableTimes: Array<string>, user: { name: string }, position: { name: string } | null }>, interviewers: Array<{ id: string }> }>, unassignedApplicants: Array<{ id: string, availableTimes: Array<string>, user: { name: string }, position: { name: string } | null }> } };

export type ConfirmInterviewTimetableMutationVariables = Exact<{
  postingId: string | number;
}>;


export type ConfirmInterviewTimetableMutation = { confirmInterviewTimetable: { confirmedAt: string | null } };

export type InterviewTimetableFieldsFragment = { confirmedAt: string | null, editing: boolean, trackCount: number, slots: Array<{ startAt: string }>, interviews: Array<{ id: string, startAt: string, track: number, location: string | null, applicants: Array<{ id: string, availableTimes: Array<string>, user: { name: string }, position: { name: string } | null }>, interviewers: Array<{ id: string }> }>, unassignedApplicants: Array<{ id: string, availableTimes: Array<string>, user: { name: string }, position: { name: string } | null }> };

export type TimetableInterviewFieldsFragment = { id: string, startAt: string, track: number, location: string | null, applicants: Array<{ id: string, availableTimes: Array<string>, user: { name: string }, position: { name: string } | null }>, interviewers: Array<{ id: string }> };

export type TimetableApplicationFieldsFragment = { id: string, availableTimes: Array<string>, user: { name: string }, position: { name: string } | null };

export type ApplicantOpinionsQueryVariables = Exact<{
  id: string | number;
}>;


export type ApplicantOpinionsQuery = { application: { id: string, profileImageUrl: string | null, user: { name: string }, position: { id: string, name: string } | null, posting: { id: string, organization: { id: string } } }, docEvaluations: Array<{ id: string, status: DocEvaluationStatus, opinion: Opinion | null, memo: string | null, submittedAt: string | null, member: { id: string }, scores: Array<{ score: number, question: { id: string } }> }> };

export type OpinionEvaluatorsQueryVariables = Exact<{
  organizationId: string | number;
}>;


export type OpinionEvaluatorsQuery = { members: Array<{ id: string, user: { name: string }, team: { name: string } | null }> };

export class TypedDocumentString<TResult, TVariables>
  extends String
  implements DocumentTypeDecoration<TResult, TVariables>
{
  __apiType?: NonNullable<DocumentTypeDecoration<TResult, TVariables>['__apiType']>;
  private value: string;
  public __meta__?: Record<string, any> | undefined;

  constructor(value: string, __meta__?: Record<string, any> | undefined) {
    super(value);
    this.value = value;
    this.__meta__ = __meta__;
  }

  override toString(): string & DocumentTypeDecoration<TResult, TVariables> {
    return this.value;
  }
}
export const MyAccountFieldsFragmentDoc = new TypedDocumentString(`
    fragment MyAccountFields on Me {
  id
  phone
  name
  profileImageUrl
  school {
    name
  }
  schoolVerification {
    schoolName
    email
    school {
      name
    }
  }
  memberships {
    id
    role
    organization {
      id
      name
      logoUrl
    }
    team {
      name
    }
  }
  notificationSettings {
    notifyResult
    notifyScrap
    notifyOperator
    marketingAgreed
  }
}
    `, {"fragmentName":"MyAccountFields"}) as unknown as TypedDocumentString<MyAccountFieldsFragment, unknown>;
export const OrganizationProfileFieldsFragmentDoc = new TypedDocumentString(`
    fragment OrganizationProfileFields on Organization {
  id
  name
  type
  scope
  reviewStatus
  school {
    name
  }
  logoUrl
  tagline
  description
  email
  fields
  keywords
  links {
    id
    url
  }
}
    `, {"fragmentName":"OrganizationProfileFields"}) as unknown as TypedDocumentString<OrganizationProfileFieldsFragment, unknown>;
export const ManagedPostingFieldsFragmentDoc = new TypedDocumentString(`
    fragment ManagedPostingFields on Posting {
  id
  title
  status
  hasInterview
  publishedAt
  recruitEndAt
  docResultConfirmedAt
  docResultScheduledAt
  finalResultScheduledAt
}
    `, {"fragmentName":"ManagedPostingFields"}) as unknown as TypedDocumentString<ManagedPostingFieldsFragment, unknown>;
export const PostingDraftFieldsFragmentDoc = new TypedDocumentString(`
    fragment PostingDraftFields on Posting {
  id
  status
  hasInterview
  updatedAt
  organization {
    id
  }
  title
  images {
    id
    url
    isRepresentative
    sortOrder
  }
  region
  fee
  allowEnrolled
  allowOnLeave
  eligibilityNote
  content
  recruitStartAt
  recruitEndAt
  docResultScheduledAt
  finalResultScheduledAt
  activityStartedOn
  activityEndedOn
  noPosition
  positions {
    id
    name
    sortOrder
  }
  profilePhotoRequired
  questions {
    id
    position {
      id
    }
    type
    title
    description
    required
    maxLength
    options {
      columns
      maxRows
      acceptFile
      acceptLink
      fileTypes
    }
    sortOrder
  }
  interviewMinutes
  breakMinutes
  interviewTimeRanges {
    id
    date
    startTime
    endTime
  }
  maxApplicantsPerInterview
  maxParallelInterviews
}
    `, {"fragmentName":"PostingDraftFields"}) as unknown as TypedDocumentString<PostingDraftFieldsFragment, unknown>;
export const PostingDetailFieldsFragmentDoc = new TypedDocumentString(`
    fragment PostingDetailFields on Posting {
  id
  title
  content
  noPosition
  hasInterview
  allowEnrolled
  allowOnLeave
  eligibilityNote
  region
  fee
  recruitStartAt
  recruitEndAt
  docResultScheduledAt
  finalResultScheduledAt
  images {
    url
    isRepresentative
    sortOrder
  }
  positions {
    id
    name
    sortOrder
  }
  questions {
    id
    title
    sortOrder
    position {
      id
    }
  }
  interviewTimeRanges {
    date
  }
  organization {
    name
    type
    logoUrl
    tagline
    keywords
    fields
    links {
      id
      url
    }
  }
}
    `, {"fragmentName":"PostingDetailFields"}) as unknown as TypedDocumentString<PostingDetailFieldsFragment, unknown>;
export const MyDocEvaluationFieldsFragmentDoc = new TypedDocumentString(`
    fragment MyDocEvaluationFields on DocEvaluation {
  id
  status
  opinion
  memo
  scores {
    question {
      id
    }
    score
  }
  updatedAt
}
    `, {"fragmentName":"MyDocEvaluationFields"}) as unknown as TypedDocumentString<MyDocEvaluationFieldsFragment, unknown>;
export const ResultMessageProgressFieldsFragmentDoc = new TypedDocumentString(`
    fragment ResultMessageProgressFields on ResultMessagePanel {
  message {
    id
    status
  }
  processedCount
  deliveredCount
  failedCount
}
    `, {"fragmentName":"ResultMessageProgressFields"}) as unknown as TypedDocumentString<ResultMessageProgressFieldsFragment, unknown>;
export const ResultMessageFieldsFragmentDoc = new TypedDocumentString(`
    fragment ResultMessageFields on Message {
  id
  status
  subject
  body
}
    `, {"fragmentName":"ResultMessageFields"}) as unknown as TypedDocumentString<ResultMessageFieldsFragment, unknown>;
export const ResultMessageRecipientFieldsFragmentDoc = new TypedDocumentString(`
    fragment ResultMessageRecipientFields on Recipient {
  application {
    id
    user {
      name
    }
    position {
      name
    }
  }
  email
  emailWarning
  suggestedDomain
  interview {
    startAt
    location
  }
  delivery {
    status
    failReason
  }
}
    `, {"fragmentName":"ResultMessageRecipientFields"}) as unknown as TypedDocumentString<ResultMessageRecipientFieldsFragment, unknown>;
export const ResultMessagePanelFieldsFragmentDoc = new TypedDocumentString(`
    fragment ResultMessagePanelFields on ResultMessagePanel {
  message {
    ...ResultMessageFields
  }
  variables
  recipientCount
  sendableCount
  processedCount
  deliveredCount
  failedCount
  recipients {
    ...ResultMessageRecipientFields
  }
}
    fragment ResultMessageFields on Message {
  id
  status
  subject
  body
}
fragment ResultMessageRecipientFields on Recipient {
  application {
    id
    user {
      name
    }
    position {
      name
    }
  }
  email
  emailWarning
  suggestedDomain
  interview {
    startAt
    location
  }
  delivery {
    status
    failReason
  }
}`, {"fragmentName":"ResultMessagePanelFields"}) as unknown as TypedDocumentString<ResultMessagePanelFieldsFragment, unknown>;
export const ResultMessagesFieldsFragmentDoc = new TypedDocumentString(`
    fragment ResultMessagesFields on ResultMessages {
  posting {
    id
    organization {
      name
    }
    interviewTimeRanges {
      date
    }
  }
  pass {
    ...ResultMessagePanelFields
  }
  fail {
    ...ResultMessagePanelFields
  }
}
    fragment ResultMessagePanelFields on ResultMessagePanel {
  message {
    ...ResultMessageFields
  }
  variables
  recipientCount
  sendableCount
  processedCount
  deliveredCount
  failedCount
  recipients {
    ...ResultMessageRecipientFields
  }
}
fragment ResultMessageFields on Message {
  id
  status
  subject
  body
}
fragment ResultMessageRecipientFields on Recipient {
  application {
    id
    user {
      name
    }
    position {
      name
    }
  }
  email
  emailWarning
  suggestedDomain
  interview {
    startAt
    location
  }
  delivery {
    status
    failReason
  }
}`, {"fragmentName":"ResultMessagesFields"}) as unknown as TypedDocumentString<ResultMessagesFieldsFragment, unknown>;
export const TimetableApplicationFieldsFragmentDoc = new TypedDocumentString(`
    fragment TimetableApplicationFields on Application {
  id
  user {
    name
  }
  position {
    name
  }
  availableTimes
}
    `, {"fragmentName":"TimetableApplicationFields"}) as unknown as TypedDocumentString<TimetableApplicationFieldsFragment, unknown>;
export const TimetableInterviewFieldsFragmentDoc = new TypedDocumentString(`
    fragment TimetableInterviewFields on Interview {
  id
  startAt
  track
  location
  applicants {
    ...TimetableApplicationFields
  }
  interviewers {
    id
  }
}
    fragment TimetableApplicationFields on Application {
  id
  user {
    name
  }
  position {
    name
  }
  availableTimes
}`, {"fragmentName":"TimetableInterviewFields"}) as unknown as TypedDocumentString<TimetableInterviewFieldsFragment, unknown>;
export const InterviewTimetableFieldsFragmentDoc = new TypedDocumentString(`
    fragment InterviewTimetableFields on InterviewTimetable {
  confirmedAt
  editing
  trackCount
  slots {
    startAt
  }
  interviews {
    ...TimetableInterviewFields
  }
  unassignedApplicants {
    ...TimetableApplicationFields
  }
}
    fragment TimetableInterviewFields on Interview {
  id
  startAt
  track
  location
  applicants {
    ...TimetableApplicationFields
  }
  interviewers {
    id
  }
}
fragment TimetableApplicationFields on Application {
  id
  user {
    name
  }
  position {
    name
  }
  availableTimes
}`, {"fragmentName":"InterviewTimetableFields"}) as unknown as TypedDocumentString<InterviewTimetableFieldsFragment, unknown>;
export const MeDocument = new TypedDocumentString(`
    query Me {
  me {
    id
    name
    memberships {
      role
      organization {
        id
        name
        logoUrl
        reviewStatus
      }
    }
  }
}
    `) as unknown as TypedDocumentString<MeQuery, MeQueryVariables>;
export const MyAccountDocument = new TypedDocumentString(`
    query MyAccount {
  me {
    ...MyAccountFields
  }
}
    fragment MyAccountFields on Me {
  id
  phone
  name
  profileImageUrl
  school {
    name
  }
  schoolVerification {
    schoolName
    email
    school {
      name
    }
  }
  memberships {
    id
    role
    organization {
      id
      name
      logoUrl
    }
    team {
      name
    }
  }
  notificationSettings {
    notifyResult
    notifyScrap
    notifyOperator
    marketingAgreed
  }
}`) as unknown as TypedDocumentString<MyAccountQuery, MyAccountQueryVariables>;
export const UpdateNotificationSettingsDocument = new TypedDocumentString(`
    mutation UpdateNotificationSettings($input: UpdateNotificationSettingsInput!) {
  updateNotificationSettings(input: $input) {
    notifyResult
    notifyScrap
    notifyOperator
    marketingAgreed
  }
}
    `) as unknown as TypedDocumentString<UpdateNotificationSettingsMutation, UpdateNotificationSettingsMutationVariables>;
export const UpdateProfileDocument = new TypedDocumentString(`
    mutation UpdateProfile($input: UpdateProfileInput!) {
  updateProfile(input: $input) {
    ...MyAccountFields
  }
}
    fragment MyAccountFields on Me {
  id
  phone
  name
  profileImageUrl
  school {
    name
  }
  schoolVerification {
    schoolName
    email
    school {
      name
    }
  }
  memberships {
    id
    role
    organization {
      id
      name
      logoUrl
    }
    team {
      name
    }
  }
  notificationSettings {
    notifyResult
    notifyScrap
    notifyOperator
    marketingAgreed
  }
}`) as unknown as TypedDocumentString<UpdateProfileMutation, UpdateProfileMutationVariables>;
export const RequestPhoneChangeDocument = new TypedDocumentString(`
    mutation RequestPhoneChange($newPhone: String!) {
  requestPhoneChange(newPhone: $newPhone)
}
    `) as unknown as TypedDocumentString<RequestPhoneChangeMutation, RequestPhoneChangeMutationVariables>;
export const VerifyPhoneChangeDocument = new TypedDocumentString(`
    mutation VerifyPhoneChange($newPhone: String!, $code: String!) {
  verifyPhoneChange(newPhone: $newPhone, code: $code)
}
    `) as unknown as TypedDocumentString<VerifyPhoneChangeMutation, VerifyPhoneChangeMutationVariables>;
export const ChangePasswordDocument = new TypedDocumentString(`
    mutation ChangePassword($input: ChangePasswordInput!) {
  changePassword(input: $input)
}
    `) as unknown as TypedDocumentString<ChangePasswordMutation, ChangePasswordMutationVariables>;
export const WithdrawDocument = new TypedDocumentString(`
    mutation Withdraw {
  withdraw
}
    `) as unknown as TypedDocumentString<WithdrawMutation, WithdrawMutationVariables>;
export const SchoolsDocument = new TypedDocumentString(`
    query Schools($keyword: String) {
  schools(keyword: $keyword) {
    id
    name
    emailDomain
  }
}
    `) as unknown as TypedDocumentString<SchoolsQuery, SchoolsQueryVariables>;
export const SchoolEmailVerificationStatusDocument = new TypedDocumentString(`
    query SchoolEmailVerificationStatus($email: String!) {
  schoolEmailVerificationStatus(email: $email)
}
    `) as unknown as TypedDocumentString<SchoolEmailVerificationStatusQuery, SchoolEmailVerificationStatusQueryVariables>;
export const RequestSchoolEmailVerificationDocument = new TypedDocumentString(`
    mutation RequestSchoolEmailVerification($email: String!) {
  requestSchoolEmailVerification(email: $email)
}
    `) as unknown as TypedDocumentString<RequestSchoolEmailVerificationMutation, RequestSchoolEmailVerificationMutationVariables>;
export const VerifySchoolEmailDocument = new TypedDocumentString(`
    mutation VerifySchoolEmail($email: String!, $code: String!) {
  verifySchoolEmail(email: $email, code: $code)
}
    `) as unknown as TypedDocumentString<VerifySchoolEmailMutation, VerifySchoolEmailMutationVariables>;
export const RequestPhoneVerificationDocument = new TypedDocumentString(`
    mutation RequestPhoneVerification($phone: String!) {
  requestPhoneVerification(phone: $phone)
}
    `) as unknown as TypedDocumentString<RequestPhoneVerificationMutation, RequestPhoneVerificationMutationVariables>;
export const VerifyPhoneDocument = new TypedDocumentString(`
    mutation VerifyPhone($phone: String!, $code: String!) {
  verifyPhone(phone: $phone, code: $code)
}
    `) as unknown as TypedDocumentString<VerifyPhoneMutation, VerifyPhoneMutationVariables>;
export const NotificationsDocument = new TypedDocumentString(`
    query Notifications($role: Role, $page: Int, $size: Int) {
  notifications(role: $role, page: $page, size: $size) {
    id
    type
    title
    linkUrl
    isRead
    createdAt
    organization {
      name
    }
  }
}
    `) as unknown as TypedDocumentString<NotificationsQuery, NotificationsQueryVariables>;
export const NotificationUnreadCountsDocument = new TypedDocumentString(`
    query NotificationUnreadCounts {
  organizer: notifications(role: OPERATOR, size: 1) {
    id
    unreadCount
  }
  applicant: notifications(role: APPLICANT, size: 1) {
    id
    unreadCount
  }
}
    `) as unknown as TypedDocumentString<NotificationUnreadCountsQuery, NotificationUnreadCountsQueryVariables>;
export const MarkNotificationsReadDocument = new TypedDocumentString(`
    mutation MarkNotificationsRead($ids: [ID!]!) {
  markNotificationsRead(ids: $ids)
}
    `) as unknown as TypedDocumentString<MarkNotificationsReadMutation, MarkNotificationsReadMutationVariables>;
export const OrganizationMembersDocument = new TypedDocumentString(`
    query OrganizationMembers($organizationId: ID!) {
  members(organizationId: $organizationId) {
    id
    role
    createdAt
    user {
      id
      name
    }
    team {
      name
    }
  }
}
    `) as unknown as TypedDocumentString<OrganizationMembersQuery, OrganizationMembersQueryVariables>;
export const OrganizationProfileDocument = new TypedDocumentString(`
    query OrganizationProfile($id: ID!) {
  organization(id: $id) {
    ...OrganizationProfileFields
  }
}
    fragment OrganizationProfileFields on Organization {
  id
  name
  type
  scope
  reviewStatus
  school {
    name
  }
  logoUrl
  tagline
  description
  email
  fields
  keywords
  links {
    id
    url
  }
}`) as unknown as TypedDocumentString<OrganizationProfileQuery, OrganizationProfileQueryVariables>;
export const UpdateOrganizationDocument = new TypedDocumentString(`
    mutation UpdateOrganization($id: ID!, $input: UpdateOrganizationInput!) {
  updateOrganization(id: $id, input: $input) {
    ...OrganizationProfileFields
  }
}
    fragment OrganizationProfileFields on Organization {
  id
  name
  type
  scope
  reviewStatus
  school {
    name
  }
  logoUrl
  tagline
  description
  email
  fields
  keywords
  links {
    id
    url
  }
}`) as unknown as TypedDocumentString<UpdateOrganizationMutation, UpdateOrganizationMutationVariables>;
export const UpdateOrganizationLogoDocument = new TypedDocumentString(`
    mutation UpdateOrganizationLogo($input: UpdateOrganizationLogoInput!) {
  updateOrganizationLogo(input: $input) {
    ...OrganizationProfileFields
  }
}
    fragment OrganizationProfileFields on Organization {
  id
  name
  type
  scope
  reviewStatus
  school {
    name
  }
  logoUrl
  tagline
  description
  email
  fields
  keywords
  links {
    id
    url
  }
}`) as unknown as TypedDocumentString<UpdateOrganizationLogoMutation, UpdateOrganizationLogoMutationVariables>;
export const KeywordSuggestionsDocument = new TypedDocumentString(`
    query KeywordSuggestions($prefix: String!) {
  keywordSuggestions(prefix: $prefix)
}
    `) as unknown as TypedDocumentString<KeywordSuggestionsQuery, KeywordSuggestionsQueryVariables>;
export const RegisterOrganizationSchoolDocument = new TypedDocumentString(`
    query RegisterOrganizationSchool {
  me {
    school {
      id
      name
    }
  }
}
    `) as unknown as TypedDocumentString<RegisterOrganizationSchoolQuery, RegisterOrganizationSchoolQueryVariables>;
export const RequestOrganizationEmailVerificationDocument = new TypedDocumentString(`
    mutation RequestOrganizationEmailVerification($email: String!) {
  requestOrganizationEmailVerification(email: $email)
}
    `) as unknown as TypedDocumentString<RequestOrganizationEmailVerificationMutation, RequestOrganizationEmailVerificationMutationVariables>;
export const VerifyOrganizationEmailDocument = new TypedDocumentString(`
    mutation VerifyOrganizationEmail($email: String!, $code: String!) {
  verifyOrganizationEmail(email: $email, code: $code)
}
    `) as unknown as TypedDocumentString<VerifyOrganizationEmailMutation, VerifyOrganizationEmailMutationVariables>;
export const CreateOrganizationDocument = new TypedDocumentString(`
    mutation CreateOrganization($input: CreateOrganizationInput!) {
  createOrganization(input: $input) {
    id
    reviewStatus
  }
}
    `) as unknown as TypedDocumentString<CreateOrganizationMutation, CreateOrganizationMutationVariables>;
export const ResubmitOrganizationDocument = new TypedDocumentString(`
    mutation ResubmitOrganization($id: ID!, $input: ResubmitOrganizationInput!) {
  resubmitOrganization(id: $id, input: $input) {
    id
    reviewStatus
  }
}
    `) as unknown as TypedDocumentString<ResubmitOrganizationMutation, ResubmitOrganizationMutationVariables>;
export const OrganizationNameAvailableDocument = new TypedDocumentString(`
    query OrganizationNameAvailable($name: String!) {
  organizationNameAvailable(name: $name)
}
    `) as unknown as TypedDocumentString<OrganizationNameAvailableQuery, OrganizationNameAvailableQueryVariables>;
export const MyOrganizationReviewsDocument = new TypedDocumentString(`
    query MyOrganizationReviews {
  me {
    memberships {
      role
      organization {
        id
        name
        type
        scope
        email
        reviewStatus
        rejectReason
        proofLink
        proofFileUrl
        createdAt
        school {
          name
        }
      }
    }
  }
}
    `) as unknown as TypedDocumentString<MyOrganizationReviewsQuery, MyOrganizationReviewsQueryVariables>;
export const OrganizationApprovalNoticeDocument = new TypedDocumentString(`
    query OrganizationApprovalNotice($id: ID!) {
  organization(id: $id) {
    id
    approvalNoticeSeenAt
  }
}
    `) as unknown as TypedDocumentString<OrganizationApprovalNoticeQuery, OrganizationApprovalNoticeQueryVariables>;
export const MarkApprovalNoticeSeenDocument = new TypedDocumentString(`
    mutation MarkApprovalNoticeSeen($organizationId: ID!) {
  markApprovalNoticeSeen(organizationId: $organizationId) {
    id
    approvalNoticeSeenAt
  }
}
    `) as unknown as TypedDocumentString<MarkApprovalNoticeSeenMutation, MarkApprovalNoticeSeenMutationVariables>;
export const OrganizationOpeningDocument = new TypedDocumentString(`
    query OrganizationOpening($id: ID!) {
  organization(id: $id) {
    id
    name
    trialEndsAt
  }
}
    `) as unknown as TypedDocumentString<OrganizationOpeningQuery, OrganizationOpeningQueryVariables>;
export const ReportPostingDocument = new TypedDocumentString(`
    mutation ReportPosting($postingId: ID!, $reason: ReportReason!, $detail: String) {
  reportPosting(postingId: $postingId, reason: $reason, detail: $detail)
}
    `) as unknown as TypedDocumentString<ReportPostingMutation, ReportPostingMutationVariables>;
export const PostingsDocument = new TypedDocumentString(`
    query Postings($filter: PostingFilter, $sort: PostingSort, $page: Int, $size: Int) {
  postings(filter: $filter, sort: $sort, page: $page, size: $size) {
    totalCount
    items {
      id
      title
      organization {
        name
        type
      }
      thumbnailUrl
      recruitEndAt
      positions {
        id
        name
        sortOrder
      }
    }
  }
}
    `) as unknown as TypedDocumentString<PostingsQuery, PostingsQueryVariables>;
export const PostingCountDocument = new TypedDocumentString(`
    query PostingCount($filter: PostingFilter) {
  postings(filter: $filter, size: 1) {
    totalCount
  }
}
    `) as unknown as TypedDocumentString<PostingCountQuery, PostingCountQueryVariables>;
export const PostingDocument = new TypedDocumentString(`
    query Posting($id: ID!) {
  posting(id: $id) {
    ...PostingDetailFields
  }
}
    fragment PostingDetailFields on Posting {
  id
  title
  content
  noPosition
  hasInterview
  allowEnrolled
  allowOnLeave
  eligibilityNote
  region
  fee
  recruitStartAt
  recruitEndAt
  docResultScheduledAt
  finalResultScheduledAt
  images {
    url
    isRepresentative
    sortOrder
  }
  positions {
    id
    name
    sortOrder
  }
  questions {
    id
    title
    sortOrder
    position {
      id
    }
  }
  interviewTimeRanges {
    date
  }
  organization {
    name
    type
    logoUrl
    tagline
    keywords
    fields
    links {
      id
      url
    }
  }
}`) as unknown as TypedDocumentString<PostingQuery, PostingQueryVariables>;
export const OrganizationPostingsDocument = new TypedDocumentString(`
    query OrganizationPostings($organizationId: ID!, $status: [PostingStatus!]) {
  organizationPostings(organizationId: $organizationId, status: $status) {
    postings {
      ...ManagedPostingFields
    }
  }
}
    fragment ManagedPostingFields on Posting {
  id
  title
  status
  hasInterview
  publishedAt
  recruitEndAt
  docResultConfirmedAt
  docResultScheduledAt
  finalResultScheduledAt
}`) as unknown as TypedDocumentString<OrganizationPostingsQuery, OrganizationPostingsQueryVariables>;
export const ManagedPostingSummaryDocument = new TypedDocumentString(`
    query ManagedPostingSummary($organizationId: ID!) {
  organization(id: $organizationId) {
    id
    upCredits
  }
}
    `) as unknown as TypedDocumentString<ManagedPostingSummaryQuery, ManagedPostingSummaryQueryVariables>;
export const PostingTabCountsDocument = new TypedDocumentString(`
    query PostingTabCounts($organizationId: ID!, $published: [PostingStatus!]!, $draft: [PostingStatus!]!, $closed: [PostingStatus!]!) {
  published: organizationPostings(
    organizationId: $organizationId
    status: $published
  ) {
    totalCount
  }
  draft: organizationPostings(organizationId: $organizationId, status: $draft) {
    totalCount
  }
  closed: organizationPostings(organizationId: $organizationId, status: $closed) {
    totalCount
  }
}
    `) as unknown as TypedDocumentString<PostingTabCountsQuery, PostingTabCountsQueryVariables>;
export const ManagedPostingDetailDocument = new TypedDocumentString(`
    query ManagedPostingDetail($id: ID!) {
  posting(id: $id) {
    ...PostingDetailFields
    status
    organization {
      id
    }
  }
}
    fragment PostingDetailFields on Posting {
  id
  title
  content
  noPosition
  hasInterview
  allowEnrolled
  allowOnLeave
  eligibilityNote
  region
  fee
  recruitStartAt
  recruitEndAt
  docResultScheduledAt
  finalResultScheduledAt
  images {
    url
    isRepresentative
    sortOrder
  }
  positions {
    id
    name
    sortOrder
  }
  questions {
    id
    title
    sortOrder
    position {
      id
    }
  }
  interviewTimeRanges {
    date
  }
  organization {
    name
    type
    logoUrl
    tagline
    keywords
    fields
    links {
      id
      url
    }
  }
}`) as unknown as TypedDocumentString<ManagedPostingDetailQuery, ManagedPostingDetailQueryVariables>;
export const SendNoticeDocument = new TypedDocumentString(`
    mutation SendNotice($postingId: ID!, $recipientType: NoticeRecipientType!, $subject: String!, $body: String!) {
  sendNotice(
    postingId: $postingId
    recipientType: $recipientType
    subject: $subject
    body: $body
  ) {
    id
  }
}
    `) as unknown as TypedDocumentString<SendNoticeMutation, SendNoticeMutationVariables>;
export const BumpPostingDocument = new TypedDocumentString(`
    mutation BumpPosting($id: ID!) {
  bumpPosting(id: $id) {
    id
    bumpRank
  }
}
    `) as unknown as TypedDocumentString<BumpPostingMutation, BumpPostingMutationVariables>;
export const DeletePostingDocument = new TypedDocumentString(`
    mutation DeletePosting($id: ID!) {
  deletePosting(id: $id)
}
    `) as unknown as TypedDocumentString<DeletePostingMutation, DeletePostingMutationVariables>;
export const PostingDraftDocument = new TypedDocumentString(`
    query PostingDraft($id: ID!) {
  posting(id: $id) {
    ...PostingDraftFields
  }
}
    fragment PostingDraftFields on Posting {
  id
  status
  hasInterview
  updatedAt
  organization {
    id
  }
  title
  images {
    id
    url
    isRepresentative
    sortOrder
  }
  region
  fee
  allowEnrolled
  allowOnLeave
  eligibilityNote
  content
  recruitStartAt
  recruitEndAt
  docResultScheduledAt
  finalResultScheduledAt
  activityStartedOn
  activityEndedOn
  noPosition
  positions {
    id
    name
    sortOrder
  }
  profilePhotoRequired
  questions {
    id
    position {
      id
    }
    type
    title
    description
    required
    maxLength
    options {
      columns
      maxRows
      acceptFile
      acceptLink
      fileTypes
    }
    sortOrder
  }
  interviewMinutes
  breakMinutes
  interviewTimeRanges {
    id
    date
    startTime
    endTime
  }
  maxApplicantsPerInterview
  maxParallelInterviews
}`) as unknown as TypedDocumentString<PostingDraftQuery, PostingDraftQueryVariables>;
export const SavePostingDraftDocument = new TypedDocumentString(`
    mutation SavePostingDraft($organizationId: ID!, $id: ID, $input: PostingDraftInput!) {
  savePostingDraft(organizationId: $organizationId, id: $id, input: $input) {
    ...PostingDraftFields
  }
}
    fragment PostingDraftFields on Posting {
  id
  status
  hasInterview
  updatedAt
  organization {
    id
  }
  title
  images {
    id
    url
    isRepresentative
    sortOrder
  }
  region
  fee
  allowEnrolled
  allowOnLeave
  eligibilityNote
  content
  recruitStartAt
  recruitEndAt
  docResultScheduledAt
  finalResultScheduledAt
  activityStartedOn
  activityEndedOn
  noPosition
  positions {
    id
    name
    sortOrder
  }
  profilePhotoRequired
  questions {
    id
    position {
      id
    }
    type
    title
    description
    required
    maxLength
    options {
      columns
      maxRows
      acceptFile
      acceptLink
      fileTypes
    }
    sortOrder
  }
  interviewMinutes
  breakMinutes
  interviewTimeRanges {
    id
    date
    startTime
    endTime
  }
  maxApplicantsPerInterview
  maxParallelInterviews
}`) as unknown as TypedDocumentString<SavePostingDraftMutation, SavePostingDraftMutationVariables>;
export const UpdatePostingDocument = new TypedDocumentString(`
    mutation UpdatePosting($id: ID!, $input: PostingDraftInput!) {
  updatePosting(id: $id, input: $input) {
    ...PostingDraftFields
  }
}
    fragment PostingDraftFields on Posting {
  id
  status
  hasInterview
  updatedAt
  organization {
    id
  }
  title
  images {
    id
    url
    isRepresentative
    sortOrder
  }
  region
  fee
  allowEnrolled
  allowOnLeave
  eligibilityNote
  content
  recruitStartAt
  recruitEndAt
  docResultScheduledAt
  finalResultScheduledAt
  activityStartedOn
  activityEndedOn
  noPosition
  positions {
    id
    name
    sortOrder
  }
  profilePhotoRequired
  questions {
    id
    position {
      id
    }
    type
    title
    description
    required
    maxLength
    options {
      columns
      maxRows
      acceptFile
      acceptLink
      fileTypes
    }
    sortOrder
  }
  interviewMinutes
  breakMinutes
  interviewTimeRanges {
    id
    date
    startTime
    endTime
  }
  maxApplicantsPerInterview
  maxParallelInterviews
}`) as unknown as TypedDocumentString<UpdatePostingMutation, UpdatePostingMutationVariables>;
export const PublishPostingDocument = new TypedDocumentString(`
    mutation PublishPosting($id: ID!) {
  publishPosting(id: $id) {
    id
    status
  }
}
    `) as unknown as TypedDocumentString<PublishPostingMutation, PublishPostingMutationVariables>;
export const PostingApplicationFormDocument = new TypedDocumentString(`
    query PostingApplicationForm($id: ID!) {
  posting(id: $id) {
    id
    title
    noPosition
    hasInterview
    interviewMinutes
    breakMinutes
    profilePhotoRequired
    positions {
      id
      name
      sortOrder
    }
    questions {
      id
      type
      title
      description
      required
      maxLength
      options {
        columns
        maxRows
        acceptFile
        acceptLink
        fileTypes
      }
      sortOrder
      position {
        id
      }
    }
    interviewTimeRanges {
      date
      startTime
      endTime
      closedSlots
      position {
        id
      }
    }
  }
}
    `) as unknown as TypedDocumentString<PostingApplicationFormQuery, PostingApplicationFormQueryVariables>;
export const SaveApplicationDraftDocument = new TypedDocumentString(`
    mutation SaveApplicationDraft($postingId: ID!, $input: ApplicationInput!) {
  saveApplicationDraft(postingId: $postingId, input: $input) {
    id
    updatedAt
  }
}
    `) as unknown as TypedDocumentString<SaveApplicationDraftMutation, SaveApplicationDraftMutationVariables>;
export const SubmitApplicationDocument = new TypedDocumentString(`
    mutation SubmitApplication($id: ID!) {
  submitApplication(id: $id) {
    id
  }
}
    `) as unknown as TypedDocumentString<SubmitApplicationMutation, SubmitApplicationMutationVariables>;
export const PostingMyApplicationsDocument = new TypedDocumentString(`
    query PostingMyApplications {
  myApplications {
    id
    submittedAt
    updatedAt
    posting {
      id
    }
    position {
      id
    }
    department
    grade
    profileImageUrl
    profileImageFileKey
    availableTimes
    answers {
      question {
        id
      }
      content
      attachments {
        type
        url
        fileKey
        fileName
        size
      }
    }
  }
}
    `) as unknown as TypedDocumentString<PostingMyApplicationsQuery, PostingMyApplicationsQueryVariables>;
export const ApplicantProfileDocument = new TypedDocumentString(`
    query ApplicantProfile {
  me {
    id
    name
    phone
    profileImageUrl
    profileImageFileKey
    school {
      name
    }
    schoolEmail
  }
}
    `) as unknown as TypedDocumentString<ApplicantProfileQuery, ApplicantProfileQueryVariables>;
export const SubmittedApplicationDocument = new TypedDocumentString(`
    query SubmittedApplication($id: ID!) {
  application(id: $id) {
    id
    submittedAt
    availableTimes
    position {
      id
      name
    }
    posting {
      id
      title
      questions {
        id
        type
        title
        description
        required
        maxLength
        options {
          columns
        }
        sortOrder
        position {
          id
        }
      }
    }
    answers {
      id
      question {
        id
      }
      content
      attachments {
        id
        type
        url
        fileName
        size
      }
    }
  }
}
    `) as unknown as TypedDocumentString<SubmittedApplicationQuery, SubmittedApplicationQueryVariables>;
export const MyApplicationsDocument = new TypedDocumentString(`
    query MyApplications {
  myApplications {
    id
    status
    submittedAt
    docResult
    finalResult
    position {
      id
      name
    }
    posting {
      id
      title
      status
      hasInterview
      docResultScheduledAt
      finalResultScheduledAt
      organization {
        name
      }
    }
  }
}
    `) as unknown as TypedDocumentString<MyApplicationsQuery, MyApplicationsQueryVariables>;
export const RecruitmentPostingDocument = new TypedDocumentString(`
    query RecruitmentPosting($id: ID!) {
  posting(id: $id) {
    id
    title
    status
    recruitEndAt
    docResultScheduledAt
    finalResultScheduledAt
    hasInterview
    noPosition
    docResultConfirmedAt
    docScorePerQuestion
  }
}
    `) as unknown as TypedDocumentString<RecruitmentPostingQuery, RecruitmentPostingQueryVariables>;
export const PostingApplicationsDocument = new TypedDocumentString(`
    query PostingApplications($postingId: ID!, $positionId: ID, $keyword: String, $sort: ApplicationSort, $page: Int) {
  postingApplications(
    postingId: $postingId
    positionId: $positionId
    keyword: $keyword
    sort: $sort
    page: $page
  ) {
    rows {
      application {
        id
        user {
          name
        }
        position {
          name
        }
      }
      docResult
      finalResult
    }
    totalCount
    positionCounts {
      position {
        id
        name
      }
      count
    }
    page
    totalPages
  }
}
    `) as unknown as TypedDocumentString<PostingApplicationsQuery, PostingApplicationsQueryVariables>;
export const DocEvaluationApplicationsDocument = new TypedDocumentString(`
    query DocEvaluationApplications($postingId: ID!, $tab: DocEvaluationTab, $positionIds: [ID!], $keyword: String, $sort: ApplicationSort, $page: Int) {
  docEvaluationApplications(
    postingId: $postingId
    tab: $tab
    positionIds: $positionIds
    keyword: $keyword
    sort: $sort
    page: $page
  ) {
    rows {
      application {
        id
        user {
          name
        }
        position {
          name
        }
        submittedAt
      }
      myEvaluationStatus
    }
    totalCount
    tabCounts {
      all
      notEvaluated
      evaluated
    }
    positionCounts {
      position {
        id
        name
      }
      count
    }
    page
    totalPages
  }
}
    `) as unknown as TypedDocumentString<DocEvaluationApplicationsQuery, DocEvaluationApplicationsQueryVariables>;
export const DocEvaluationApplicationChipsDocument = new TypedDocumentString(`
    query DocEvaluationApplicationChips($postingId: ID!) {
  docEvaluationApplicationChips(postingId: $postingId) {
    application {
      id
      user {
        name
      }
    }
    myEvaluationStatus
  }
}
    `) as unknown as TypedDocumentString<DocEvaluationApplicationChipsQuery, DocEvaluationApplicationChipsQueryVariables>;
export const DocEvaluationApplicationDetailDocument = new TypedDocumentString(`
    query DocEvaluationApplicationDetail($id: ID!) {
  application(id: $id) {
    id
    user {
      name
    }
    position {
      id
      name
    }
    department
    grade
    profileImageUrl
    profileSnapshot
    availableTimes
    answers {
      id
      question {
        id
        type
        title
        description
        required
        maxLength
        sortOrder
      }
      content
      attachments {
        id
        type
        url
        fileName
      }
    }
  }
}
    `) as unknown as TypedDocumentString<DocEvaluationApplicationDetailQuery, DocEvaluationApplicationDetailQueryVariables>;
export const PostingQuestionsDocument = new TypedDocumentString(`
    query PostingQuestions($id: ID!) {
  posting(id: $id) {
    id
    questions {
      id
      type
      title
      description
      required
      maxLength
      sortOrder
      position {
        id
      }
      options {
        columns
      }
    }
  }
}
    `) as unknown as TypedDocumentString<PostingQuestionsQuery, PostingQuestionsQueryVariables>;
export const MyDocEvaluationDocument = new TypedDocumentString(`
    query MyDocEvaluation($applicationId: ID!) {
  myDocEvaluation(applicationId: $applicationId) {
    ...MyDocEvaluationFields
  }
}
    fragment MyDocEvaluationFields on DocEvaluation {
  id
  status
  opinion
  memo
  scores {
    question {
      id
    }
    score
  }
  updatedAt
}`) as unknown as TypedDocumentString<MyDocEvaluationQuery, MyDocEvaluationQueryVariables>;
export const SaveDocEvaluationDocument = new TypedDocumentString(`
    mutation SaveDocEvaluation($input: SaveDocEvaluationInput!, $submit: Boolean!) {
  saveDocEvaluation(input: $input, submit: $submit) {
    evaluation {
      ...MyDocEvaluationFields
    }
    remainingCount
    nextUnevaluatedApplicationId
  }
}
    fragment MyDocEvaluationFields on DocEvaluation {
  id
  status
  opinion
  memo
  scores {
    question {
      id
    }
    score
  }
  updatedAt
}`) as unknown as TypedDocumentString<SaveDocEvaluationMutation, SaveDocEvaluationMutationVariables>;
export const DocEvaluationSummaryDocument = new TypedDocumentString(`
    query DocEvaluationSummary($postingId: ID!, $tab: DocResultTab, $positionIds: [ID!], $keyword: String, $sort: DocSummarySort, $page: Int) {
  docEvaluationSummary(
    postingId: $postingId
    tab: $tab
    positionIds: $positionIds
    keyword: $keyword
    sort: $sort
    page: $page
  ) {
    rows {
      application {
        id
        user {
          name
        }
        position {
          id
          name
        }
      }
      docResult
      rank
      averageScore
      opinionCounts {
        pass
        hold
        fail
        notEvaluated
      }
      evaluationComplete
    }
    tabCounts {
      all
      pass
      hold
      fail
    }
    positionCounts {
      position {
        id
        name
      }
      count
    }
    page
    totalPages
    summary {
      totalCount
      evaluatedCount
      holdCount
      passCount
      failCount
      allEvaluated
      pendingCount
      canConfirm
    }
  }
}
    `) as unknown as TypedDocumentString<DocEvaluationSummaryQuery, DocEvaluationSummaryQueryVariables>;
export const SetDocResultDocument = new TypedDocumentString(`
    mutation SetDocResult($applicationId: ID!, $result: DocResult!) {
  setDocResult(applicationId: $applicationId, result: $result) {
    application {
      id
    }
    docResult
  }
}
    `) as unknown as TypedDocumentString<SetDocResultMutation, SetDocResultMutationVariables>;
export const ConfirmDocResultDocument = new TypedDocumentString(`
    mutation ConfirmDocResult($postingId: ID!) {
  confirmDocResult(postingId: $postingId) {
    posting {
      id
      docResultConfirmedAt
    }
  }
}
    `) as unknown as TypedDocumentString<ConfirmDocResultMutation, ConfirmDocResultMutationVariables>;
export const ResultMessagesDocument = new TypedDocumentString(`
    query ResultMessages($postingId: ID!, $type: MessageType!) {
  resultMessages(postingId: $postingId, type: $type) {
    ...ResultMessagesFields
  }
}
    fragment ResultMessagesFields on ResultMessages {
  posting {
    id
    organization {
      name
    }
    interviewTimeRanges {
      date
    }
  }
  pass {
    ...ResultMessagePanelFields
  }
  fail {
    ...ResultMessagePanelFields
  }
}
fragment ResultMessagePanelFields on ResultMessagePanel {
  message {
    ...ResultMessageFields
  }
  variables
  recipientCount
  sendableCount
  processedCount
  deliveredCount
  failedCount
  recipients {
    ...ResultMessageRecipientFields
  }
}
fragment ResultMessageFields on Message {
  id
  status
  subject
  body
}
fragment ResultMessageRecipientFields on Recipient {
  application {
    id
    user {
      name
    }
    position {
      name
    }
  }
  email
  emailWarning
  suggestedDomain
  interview {
    startAt
    location
  }
  delivery {
    status
    failReason
  }
}`) as unknown as TypedDocumentString<ResultMessagesQuery, ResultMessagesQueryVariables>;
export const ResultMessageProgressDocument = new TypedDocumentString(`
    query ResultMessageProgress($postingId: ID!, $type: MessageType!) {
  resultMessages(postingId: $postingId, type: $type) {
    pass {
      ...ResultMessageProgressFields
    }
    fail {
      ...ResultMessageProgressFields
    }
  }
}
    fragment ResultMessageProgressFields on ResultMessagePanel {
  message {
    id
    status
  }
  processedCount
  deliveredCount
  failedCount
}`) as unknown as TypedDocumentString<ResultMessageProgressQuery, ResultMessageProgressQueryVariables>;
export const SaveMessageDocument = new TypedDocumentString(`
    mutation SaveMessage($postingId: ID!, $type: MessageType!, $target: MessageTarget!, $subject: String!, $body: String!) {
  saveMessage(
    postingId: $postingId
    type: $type
    target: $target
    subject: $subject
    body: $body
  ) {
    ...ResultMessageFields
  }
}
    fragment ResultMessageFields on Message {
  id
  status
  subject
  body
}`) as unknown as TypedDocumentString<SaveMessageMutation, SaveMessageMutationVariables>;
export const SendMessagesDocument = new TypedDocumentString(`
    mutation SendMessages($postingId: ID!, $type: MessageType!, $targets: [MessageTarget!]!) {
  sendMessages(postingId: $postingId, type: $type, targets: $targets) {
    ...ResultMessagesFields
  }
}
    fragment ResultMessagesFields on ResultMessages {
  posting {
    id
    organization {
      name
    }
    interviewTimeRanges {
      date
    }
  }
  pass {
    ...ResultMessagePanelFields
  }
  fail {
    ...ResultMessagePanelFields
  }
}
fragment ResultMessagePanelFields on ResultMessagePanel {
  message {
    ...ResultMessageFields
  }
  variables
  recipientCount
  sendableCount
  processedCount
  deliveredCount
  failedCount
  recipients {
    ...ResultMessageRecipientFields
  }
}
fragment ResultMessageFields on Message {
  id
  status
  subject
  body
}
fragment ResultMessageRecipientFields on Recipient {
  application {
    id
    user {
      name
    }
    position {
      name
    }
  }
  email
  emailWarning
  suggestedDomain
  interview {
    startAt
    location
  }
  delivery {
    status
    failReason
  }
}`) as unknown as TypedDocumentString<SendMessagesMutation, SendMessagesMutationVariables>;
export const InterviewTimetablePostingDocument = new TypedDocumentString(`
    query InterviewTimetablePosting($id: ID!) {
  posting(id: $id) {
    id
    interviewMinutes
    breakMinutes
    organization {
      id
    }
  }
}
    `) as unknown as TypedDocumentString<InterviewTimetablePostingQuery, InterviewTimetablePostingQueryVariables>;
export const TimetableInterviewersDocument = new TypedDocumentString(`
    query TimetableInterviewers($organizationId: ID!) {
  members(organizationId: $organizationId) {
    id
    role
    user {
      name
    }
    team {
      name
    }
  }
}
    `) as unknown as TypedDocumentString<TimetableInterviewersQuery, TimetableInterviewersQueryVariables>;
export const InterviewTimetableDocument = new TypedDocumentString(`
    query InterviewTimetable($postingId: ID!) {
  interviewTimetable(postingId: $postingId) {
    ...InterviewTimetableFields
  }
}
    fragment InterviewTimetableFields on InterviewTimetable {
  confirmedAt
  editing
  trackCount
  slots {
    startAt
  }
  interviews {
    ...TimetableInterviewFields
  }
  unassignedApplicants {
    ...TimetableApplicationFields
  }
}
fragment TimetableInterviewFields on Interview {
  id
  startAt
  track
  location
  applicants {
    ...TimetableApplicationFields
  }
  interviewers {
    id
  }
}
fragment TimetableApplicationFields on Application {
  id
  user {
    name
  }
  position {
    name
  }
  availableTimes
}`) as unknown as TypedDocumentString<InterviewTimetableQuery, InterviewTimetableQueryVariables>;
export const GenerateInterviewTimetableDocument = new TypedDocumentString(`
    mutation GenerateInterviewTimetable($postingId: ID!) {
  generateInterviewTimetable(postingId: $postingId) {
    ...InterviewTimetableFields
  }
}
    fragment InterviewTimetableFields on InterviewTimetable {
  confirmedAt
  editing
  trackCount
  slots {
    startAt
  }
  interviews {
    ...TimetableInterviewFields
  }
  unassignedApplicants {
    ...TimetableApplicationFields
  }
}
fragment TimetableInterviewFields on Interview {
  id
  startAt
  track
  location
  applicants {
    ...TimetableApplicationFields
  }
  interviewers {
    id
  }
}
fragment TimetableApplicationFields on Application {
  id
  user {
    name
  }
  position {
    name
  }
  availableTimes
}`) as unknown as TypedDocumentString<GenerateInterviewTimetableMutation, GenerateInterviewTimetableMutationVariables>;
export const AddInterviewTrackDocument = new TypedDocumentString(`
    mutation AddInterviewTrack($postingId: ID!) {
  addInterviewTrack(postingId: $postingId) {
    ...InterviewTimetableFields
  }
}
    fragment InterviewTimetableFields on InterviewTimetable {
  confirmedAt
  editing
  trackCount
  slots {
    startAt
  }
  interviews {
    ...TimetableInterviewFields
  }
  unassignedApplicants {
    ...TimetableApplicationFields
  }
}
fragment TimetableInterviewFields on Interview {
  id
  startAt
  track
  location
  applicants {
    ...TimetableApplicationFields
  }
  interviewers {
    id
  }
}
fragment TimetableApplicationFields on Application {
  id
  user {
    name
  }
  position {
    name
  }
  availableTimes
}`) as unknown as TypedDocumentString<AddInterviewTrackMutation, AddInterviewTrackMutationVariables>;
export const UpdateInterviewDocument = new TypedDocumentString(`
    mutation UpdateInterview($postingId: ID!, $input: InterviewInput!) {
  updateInterview(postingId: $postingId, input: $input) {
    ...InterviewTimetableFields
  }
}
    fragment InterviewTimetableFields on InterviewTimetable {
  confirmedAt
  editing
  trackCount
  slots {
    startAt
  }
  interviews {
    ...TimetableInterviewFields
  }
  unassignedApplicants {
    ...TimetableApplicationFields
  }
}
fragment TimetableInterviewFields on Interview {
  id
  startAt
  track
  location
  applicants {
    ...TimetableApplicationFields
  }
  interviewers {
    id
  }
}
fragment TimetableApplicationFields on Application {
  id
  user {
    name
  }
  position {
    name
  }
  availableTimes
}`) as unknown as TypedDocumentString<UpdateInterviewMutation, UpdateInterviewMutationVariables>;
export const StartInterviewTimetableEditDocument = new TypedDocumentString(`
    mutation StartInterviewTimetableEdit($postingId: ID!) {
  startInterviewTimetableEdit(postingId: $postingId) {
    ...InterviewTimetableFields
  }
}
    fragment InterviewTimetableFields on InterviewTimetable {
  confirmedAt
  editing
  trackCount
  slots {
    startAt
  }
  interviews {
    ...TimetableInterviewFields
  }
  unassignedApplicants {
    ...TimetableApplicationFields
  }
}
fragment TimetableInterviewFields on Interview {
  id
  startAt
  track
  location
  applicants {
    ...TimetableApplicationFields
  }
  interviewers {
    id
  }
}
fragment TimetableApplicationFields on Application {
  id
  user {
    name
  }
  position {
    name
  }
  availableTimes
}`) as unknown as TypedDocumentString<StartInterviewTimetableEditMutation, StartInterviewTimetableEditMutationVariables>;
export const CancelInterviewTimetableEditDocument = new TypedDocumentString(`
    mutation CancelInterviewTimetableEdit($postingId: ID!) {
  cancelInterviewTimetableEdit(postingId: $postingId) {
    ...InterviewTimetableFields
  }
}
    fragment InterviewTimetableFields on InterviewTimetable {
  confirmedAt
  editing
  trackCount
  slots {
    startAt
  }
  interviews {
    ...TimetableInterviewFields
  }
  unassignedApplicants {
    ...TimetableApplicationFields
  }
}
fragment TimetableInterviewFields on Interview {
  id
  startAt
  track
  location
  applicants {
    ...TimetableApplicationFields
  }
  interviewers {
    id
  }
}
fragment TimetableApplicationFields on Application {
  id
  user {
    name
  }
  position {
    name
  }
  availableTimes
}`) as unknown as TypedDocumentString<CancelInterviewTimetableEditMutation, CancelInterviewTimetableEditMutationVariables>;
export const ConfirmInterviewTimetableDocument = new TypedDocumentString(`
    mutation ConfirmInterviewTimetable($postingId: ID!) {
  confirmInterviewTimetable(postingId: $postingId) {
    confirmedAt
  }
}
    `) as unknown as TypedDocumentString<ConfirmInterviewTimetableMutation, ConfirmInterviewTimetableMutationVariables>;
export const ApplicantOpinionsDocument = new TypedDocumentString(`
    query ApplicantOpinions($id: ID!) {
  application(id: $id) {
    id
    user {
      name
    }
    position {
      id
      name
    }
    profileImageUrl
    posting {
      id
      organization {
        id
      }
    }
  }
  docEvaluations(applicationId: $id) {
    id
    status
    opinion
    memo
    submittedAt
    member {
      id
    }
    scores {
      question {
        id
      }
      score
    }
  }
}
    `) as unknown as TypedDocumentString<ApplicantOpinionsQuery, ApplicantOpinionsQueryVariables>;
export const OpinionEvaluatorsDocument = new TypedDocumentString(`
    query OpinionEvaluators($organizationId: ID!) {
  members(organizationId: $organizationId) {
    id
    user {
      name
    }
    team {
      name
    }
  }
}
    `) as unknown as TypedDocumentString<OpinionEvaluatorsQuery, OpinionEvaluatorsQueryVariables>;