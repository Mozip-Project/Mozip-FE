import { accountEditHandlers } from '@/features/account/mocks/accountEditHandlers'
import { accountHandlers } from '@/features/account/mocks/accountHandlers'
import { organizationOpeningHandlers } from '@/features/organization/mocks/organizationOpeningHandlers'
import { organizationRegisterHandlers } from '@/features/organization/mocks/organizationRegisterHandlers'
import { applicantManagementHandlers } from '@/features/recruitment/mocks/applicantManagementHandlers'
import { applicantOpinionsHandlers } from '@/features/recruitment/mocks/applicantOpinionsHandlers'
import { documentResultHandlers } from '@/features/recruitment/mocks/documentResultHandlers'
import { documentReviewHandlers } from '@/features/recruitment/mocks/documentReviewHandlers'
import { interviewTimetableHandlers } from '@/features/recruitment/mocks/interviewTimetableHandlers'
import { resultNoticeHandlers } from '@/features/recruitment/mocks/resultNoticeHandlers'
import { fileUploadHandlers } from './fileUploadHandlers'
import type { AnyHandler } from 'msw'

// 공고(posting)·모집 공고 조회(RecruitmentPosting)·지원자 지원서는 실서버라 handler 없음
const handlers: AnyHandler[] = [
  ...accountHandlers,
  ...accountEditHandlers,
  // 단체 이름 중복 확인·메일 인증·재신청은 서버 배포 전이라 MSW, 단체 생성은 실서버
  ...organizationRegisterHandlers,
  // 개설 완료 안내를 본 시각(approvalNoticeSeenAt)은 서버 배포 전이라 MSW, 단체 정보는 실서버
  ...organizationOpeningHandlers,
  ...applicantManagementHandlers,
  ...documentReviewHandlers,
  ...documentResultHandlers,
  ...applicantOpinionsHandlers,
  ...resultNoticeHandlers,
  ...interviewTimetableHandlers,
  ...fileUploadHandlers,
]

export { handlers }
