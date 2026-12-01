import SearchIcon from '@/assets/icons/search.svg'
import { EmptyState } from '@/components/ui/EmptyState/emptyState'
import {
  RecruitmentBoardFilterResetButton,
  RecruitmentBoardSearchClearButton,
} from './recruitmentBoard'
import type { ComponentProps, ReactNode } from 'react'

type RecruitmentBoardEmptyStateProps = Omit<ComponentProps<typeof EmptyState>, 'className'>

// 표 영역 안에 표시, 조건 변경 결과를 화면 이동 없이 알림
function RecruitmentBoardEmptyState(props: RecruitmentBoardEmptyStateProps) {
  return (
    <div role="status">
      <EmptyState className="rounded-none border-0" {...props} />
    </div>
  )
}

type RecruitmentBoardSearchEmptyStateProps = {
  keyword: string
  // TODO: 화면별 버튼 문구(검색어 삭제·지우기) 통일 여부 디자인 확인 후 제거
  clearLabel: string
}

// 검색어 지우기 버튼이 RecruitmentBoard의 검색 상태를 쓰므로 board 안에서만 사용
function RecruitmentBoardSearchEmptyState({
  keyword,
  clearLabel,
}: RecruitmentBoardSearchEmptyStateProps) {
  return (
    <RecruitmentBoardEmptyState
      icon={<SearchIcon className="size-7" />}
      title={`'${keyword}'에 해당하는 지원자가 없어요`}
      description="이름을 다시 확인하거나 다른 검색어로 찾아보세요."
      actions={<RecruitmentBoardSearchClearButton>{clearLabel}</RecruitmentBoardSearchClearButton>}
    />
  )
}

type RecruitmentBoardFilterEmptyStateProps = {
  // TODO: 화면별 아이콘(필터·검색)과 설명 문구 통일 여부 디자인 확인 후 정리
  icon: ReactNode
  description: string
}

// 필터 초기화 버튼이 RecruitmentBoard의 조건 상태를 쓰므로 board 안에서만 사용
function RecruitmentBoardFilterEmptyState({
  icon,
  description,
}: RecruitmentBoardFilterEmptyStateProps) {
  return (
    <RecruitmentBoardEmptyState
      icon={icon}
      title="조건에 맞는 지원자가 없어요"
      description={description}
      actions={<RecruitmentBoardFilterResetButton />}
    />
  )
}

export {
  RecruitmentBoardEmptyState,
  RecruitmentBoardFilterEmptyState,
  RecruitmentBoardSearchEmptyState,
}
