import { accountEditHandlers } from '@/features/account/mocks/accountEditHandlers'
import { accountHandlers } from '@/features/account/mocks/accountHandlers'
import { applicantManagementHandlers } from '@/features/recruitment/mocks/applicantManagementHandlers'
import { applicantOpinionsHandlers } from '@/features/recruitment/mocks/applicantOpinionsHandlers'
import { applicationFormHandlers } from '@/features/recruitment/mocks/applicationFormHandlers'
import { documentResultHandlers } from '@/features/recruitment/mocks/documentResultHandlers'
import { documentReviewHandlers } from '@/features/recruitment/mocks/documentReviewHandlers'
import { interviewTimetableHandlers } from '@/features/recruitment/mocks/interviewTimetableHandlers'
import { resultNoticeHandlers } from '@/features/recruitment/mocks/resultNoticeHandlers'
import { submittedApplicationHandlers } from '@/features/recruitment/mocks/submittedApplicationHandlers'
import { fileUploadHandlers } from './fileUploadHandlers'
import type { AnyHandler } from 'msw'

// 공고(posting)와 모집 공고 조회(RecruitmentPosting)는 실서버라 handler 없음
const handlers: AnyHandler[] = [
  ...applicationFormHandlers,
  ...accountHandlers,
  ...accountEditHandlers,
  ...applicantManagementHandlers,
  ...documentReviewHandlers,
  ...documentResultHandlers,
  ...applicantOpinionsHandlers,
  ...resultNoticeHandlers,
  ...interviewTimetableHandlers,
  ...submittedApplicationHandlers,
  ...fileUploadHandlers,
]

export { handlers }
