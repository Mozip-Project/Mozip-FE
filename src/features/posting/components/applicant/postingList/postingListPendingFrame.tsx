'use client'

import { useDelayedFlag } from '@/hooks/useDelayedFlag'
import { usePostingListQuery } from './postingListQueryContext'
import type { ReactNode } from 'react'

// 빠른 응답에서는 스켈레톤이 잠깐 보였다 사라지는 깜빡임이 없도록 기다린 뒤 표시
const PENDING_SKELETON_DELAY_MS = 300

type PostingListPendingFrameProps = {
  children: ReactNode
  skeleton: ReactNode
}

// 조건·페이지를 바꾼 뒤 새 결과가 늦으면 이전 목록 대신 스켈레톤 표시
function PostingListPendingFrame({ children, skeleton }: PostingListPendingFrameProps) {
  const { isPending } = usePostingListQuery()
  const isSkeletonShown = useDelayedFlag(isPending, PENDING_SKELETON_DELAY_MS)

  return <div aria-busy={isPending}>{isSkeletonShown ? skeleton : children}</div>
}

export { PostingListPendingFrame }
