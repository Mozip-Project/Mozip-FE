'use client'

import { useRef, type PointerEvent, type RefObject } from 'react'
import { cn } from '@/lib/utils'
import type { ScrollThumb } from '@/utils/scrollThumb'

type ScrollBarProps = {
  scrollRef: RefObject<HTMLElement | null>
  thumb: ScrollThumb
  className?: string
  thumbClassName?: string
}

// 기본 스크롤바를 숨긴 영역 아래에 두는 4px 막대, 막대를 끌어 이동
function ScrollBar({ scrollRef, thumb, className, thumbClassName }: ScrollBarProps) {
  const dragStartRef = useRef<{ pointerX: number; scrollLeft: number } | null>(null)

  function handlePointerDown(event: PointerEvent<HTMLSpanElement>) {
    if (!scrollRef.current) {
      return
    }
    event.currentTarget.setPointerCapture(event.pointerId)
    dragStartRef.current = { pointerX: event.clientX, scrollLeft: scrollRef.current.scrollLeft }
  }

  // 막대가 움직일 수 있는 거리를 전체 스크롤 거리에 맞춤
  function handlePointerMove(event: PointerEvent<HTMLSpanElement>) {
    const scroller = scrollRef.current
    const track = event.currentTarget.parentElement
    if (!dragStartRef.current || !scroller || !track) {
      return
    }
    const thumbTravelPx = track.clientWidth * (1 - thumb.sizeRatio)
    const maxScrollPx = scroller.scrollWidth - scroller.clientWidth
    if (thumbTravelPx <= 0) {
      return
    }
    scroller.scrollLeft =
      dragStartRef.current.scrollLeft +
      ((event.clientX - dragStartRef.current.pointerX) * maxScrollPx) / thumbTravelPx
  }

  function handlePointerUp() {
    dragStartRef.current = null
  }

  return (
    <div
      aria-hidden
      data-slot="scroll-bar"
      className={cn('relative h-1 overflow-hidden rounded-[2px] bg-neutral-weak', className)}
    >
      <span
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={cn(
          'absolute inset-y-0 left-0 cursor-pointer touch-none rounded-[2px] bg-(--text-color-neutral-faint)',
          thumbClassName,
        )}
        style={{
          width: `${thumb.sizeRatio * 100}%`,
          transform: `translateX(${(thumb.offsetRatio / thumb.sizeRatio) * 100}%)`,
        }}
      />
    </div>
  )
}

export { ScrollBar }
