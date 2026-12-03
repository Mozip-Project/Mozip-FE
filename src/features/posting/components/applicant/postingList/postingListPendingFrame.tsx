'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { usePostingListQuery } from './postingListQueryContext'

// 빠른 응답에서는 흐려졌다 돌아오는 깜빡임이 없도록 기다린 뒤 표시
const PENDING_DIM_DELAY_MS = 300

type PostingListPendingFrameProps = {
  children: ReactNode
}

// 조건을 바꾼 뒤 새 결과가 올 때까지 이전 목록을 흐리게 유지
function PostingListPendingFrame({ children }: PostingListPendingFrameProps) {
  const { isPending } = usePostingListQuery()
  const [isDelayPassed, setIsDelayPassed] = useState(false)

  if (!isPending && isDelayPassed) {
    setIsDelayPassed(false)
  }

  useEffect(() => {
    if (!isPending) {
      return
    }

    const timer = setTimeout(() => setIsDelayPassed(true), PENDING_DIM_DELAY_MS)
    return () => clearTimeout(timer)
  }, [isPending])

  const isDimmed = isPending && isDelayPassed

  return (
    <div
      aria-busy={isPending}
      className={cn(
        'transition-opacity motion-reduce:transition-none',
        isDimmed && 'pointer-events-none opacity-50',
      )}
    >
      {children}
    </div>
  )
}

export { PostingListPendingFrame }
