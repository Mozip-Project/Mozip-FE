import { ErrorState } from '@/components/ui/ErrorState/errorState'

// 서류 평가·취합 목록 공통, 이전 목록이 없는 조회 실패만 표시
function RecruitmentBoardLoadError() {
  return <ErrorState kind="temporary" homeHref="/manage" />
}

export { RecruitmentBoardLoadError }
