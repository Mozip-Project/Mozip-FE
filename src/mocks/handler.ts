import { accountEditHandlers } from '@/features/account/mocks/accountEditHandlers'
import { accountHandlers } from '@/features/account/mocks/accountHandlers'
import { fileUploadHandlers } from './fileUploadHandlers'
import type { AnyHandler } from 'msw'

// 공고(posting)·모집 공고 조회(RecruitmentPosting)·지원자 지원서·지원자 관리·서류 평가(목록·평가하기)·서류 취합·운영진 의견·결과 안내·면접 타임테이블은 실서버라 handler 없음
const handlers: AnyHandler[] = [...accountHandlers, ...accountEditHandlers, ...fileUploadHandlers]

export { handlers }
