import { interviewTimetableHandlers } from '@/features/recruitment/mocks/interviewTimetableHandlers'
import { resultNoticeHandlers } from '@/features/recruitment/mocks/resultNoticeHandlers'
import { fileUploadHandlers } from './fileUploadHandlers'
import type { AnyHandler } from 'msw'

// 공고(posting)·모집 공고 조회(RecruitmentPosting)·지원자 지원서·지원자 관리·서류 평가(목록·평가하기)·서류 취합·운영진 의견·단체 등록·마이페이지는 실서버라 handler 없음
const handlers: AnyHandler[] = [
  ...resultNoticeHandlers,
  ...interviewTimetableHandlers,
  ...fileUploadHandlers,
]

export { handlers }
