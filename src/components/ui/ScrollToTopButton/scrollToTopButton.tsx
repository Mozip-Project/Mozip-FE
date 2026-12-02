'use client'

import { useEffect, useState } from 'react'
import ArrowUpIcon from '@/assets/icons/arrowUp.svg'
import { cn } from '@/lib/utils'

// leaving은 사라지는 애니메이션 재생 중, 끝나면 hidden
type ButtonVisibility = 'hidden' | 'shown' | 'leaving'

const VISIBILITY_CLASS_NAME = {
  hidden: '',
  shown: 'motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2',
  leaving:
    'pointer-events-none fill-mode-forwards motion-safe:animate-out motion-safe:fade-out-0 motion-safe:slide-out-to-bottom-2',
} satisfies Record<ButtonVisibility, string>

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function handleScrollToTop() {
  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
}

// 움직임 줄이기면 끝을 알려 줄 애니메이션이 없어 바로 숨김
function getNextVisibility(previous: ButtonVisibility, isScrolledPastScreen: boolean) {
  if (isScrolledPastScreen) {
    return 'shown'
  }
  if (previous === 'shown' && !prefersReducedMotion()) {
    return 'leaving'
  }
  return previous === 'leaving' ? 'leaving' : 'hidden'
}

type ScrollToTopButtonProps = {
  // 화면마다 고정 위치가 달라 위치·표시 범위는 호출부에서 지정
  className?: string
}

// 한 화면 높이보다 더 내렸을 때만 표시, 나타나고 사라질 때 아래로 살짝 움직임
function ScrollToTopButton({ className }: ScrollToTopButtonProps) {
  const [visibility, setVisibility] = useState<ButtonVisibility>('hidden')

  useEffect(() => {
    function updateVisibility() {
      const isScrolledPastScreen = window.scrollY > window.innerHeight
      setVisibility((previous) => getNextVisibility(previous, isScrolledPastScreen))
    }

    updateVisibility()
    window.addEventListener('scroll', updateVisibility, { passive: true })
    return () => window.removeEventListener('scroll', updateVisibility)
  }, [])

  function handleAnimationEnd() {
    if (visibility === 'leaving') {
      setVisibility('hidden')
    }
  }

  if (visibility === 'hidden') {
    return null
  }

  const isLeaving = visibility === 'leaving'

  return (
    <button
      type="button"
      aria-label="맨 위로 이동"
      inert={isLeaving}
      onClick={handleScrollToTop}
      onAnimationEnd={handleAnimationEnd}
      className={cn(
        'z-10 flex size-11 cursor-pointer items-center justify-center rounded-full bg-layer-default text-neutral shadow-floating duration-200 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring focus-visible:outline-solid',
        VISIBILITY_CLASS_NAME[visibility],
        className,
      )}
    >
      <ArrowUpIcon aria-hidden className="size-6" />
    </button>
  )
}

export { ScrollToTopButton }
