import { accountEditHandlers } from '@/features/account/mocks/accountEditHandlers'
import { accountHandlers } from '@/features/account/mocks/accountHandlers'
import { organizationOpeningHandlers } from '@/features/organization/mocks/organizationOpeningHandlers'
import { organizationRegisterHandlers } from '@/features/organization/mocks/organizationRegisterHandlers'
import { managedPostingHandlers } from '@/features/posting/mocks/managedPostingHandlers'
import { postingDetailHandlers } from '@/features/posting/mocks/postingDetailHandlers'
import { postingDraftHandlers } from '@/features/posting/mocks/postingDraftHandlers'
import { postingListHandlers } from '@/features/posting/mocks/postingListHandlers'
import { postingReportHandlers } from '@/features/posting/mocks/postingReportHandlers'
import { applicantManagementHandlers } from '@/features/recruitment/mocks/applicantManagementHandlers'
import { applicantOpinionsHandlers } from '@/features/recruitment/mocks/applicantOpinionsHandlers'
import { applicationFormHandlers } from '@/features/recruitment/mocks/applicationFormHandlers'
import { documentResultHandlers } from '@/features/recruitment/mocks/documentResultHandlers'
import { documentReviewHandlers } from '@/features/recruitment/mocks/documentReviewHandlers'
import { interviewTimetableHandlers } from '@/features/recruitment/mocks/interviewTimetableHandlers'
import { recruitmentPostingHandlers } from '@/features/recruitment/mocks/recruitmentPostingHandlers'
import { resultNoticeHandlers } from '@/features/recruitment/mocks/resultNoticeHandlers'
import { submittedApplicationHandlers } from '@/features/recruitment/mocks/submittedApplicationHandlers'
import { fileUploadHandlers, profileImageUploadHandlers } from './fileUploadHandlers'
import type { AnyHandler } from 'msw'

// 전시회 시연 모드는 공고 작성 저장·조회·게시를 실제 서버로 보냄 (전시회 후 삭제)
const isPostingDemoMode = process.env.NEXT_PUBLIC_POSTING_DEMO_MODE === 'enabled'

const handlers: AnyHandler[] = [
  ...postingListHandlers,
  ...postingDetailHandlers,
  ...postingReportHandlers,
  ...applicationFormHandlers,
  ...accountHandlers,
  ...accountEditHandlers,
  // 단체 이름 중복 확인·메일 인증은 서버에 없어 MSW, 단체 생성은 실서버
  ...organizationRegisterHandlers,
  // 개설 완료 안내 기록은 서버에 없어 MSW, 단체 정보는 실서버
  ...organizationOpeningHandlers,
  ...managedPostingHandlers,
  ...(isPostingDemoMode ? [] : postingDraftHandlers),
  ...recruitmentPostingHandlers,
  ...applicantManagementHandlers,
  ...documentReviewHandlers,
  ...documentResultHandlers,
  ...applicantOpinionsHandlers,
  ...resultNoticeHandlers,
  ...interviewTimetableHandlers,
  ...submittedApplicationHandlers,
  // 시연 모드는 공고 작성이 실제 서버로 가서 업로드도 실제 presigned-url 사용, 서버에 없는 프로필 사진만 MSW
  ...(isPostingDemoMode ? profileImageUploadHandlers : fileUploadHandlers),
]

export { handlers }
