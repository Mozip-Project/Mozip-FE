import { useEffect, useState, type RefObject } from 'react'
import { getScrollThumb, type ScrollThumb } from '@/utils/scrollThumb'

const NO_OVERFLOW = getScrollThumb({ scrollLeft: 0, scrollWidth: 0, clientWidth: 0 })

type UseScrollThumbOptions = {
  // 스크롤 영역 안에서 움직이지 않는 고정 열 폭, 막대는 나머지 영역 기준
  fixedWidthPx?: number
}

// contentKey가 바뀌면 너비 변화 없이 스크롤 길이만 달라져 다시 계산
function useScrollThumb(
  scrollRef: RefObject<HTMLElement | null>,
  contentKey: unknown,
  { fixedWidthPx = 0 }: UseScrollThumbOptions = {},
) {
  const [thumb, setThumb] = useState<ScrollThumb>(NO_OVERFLOW)

  useEffect(() => {
    const scroller = scrollRef.current
    if (!scroller) {
      return
    }

    function updateThumb() {
      if (scroller) {
        setThumb(
          getScrollThumb({
            scrollLeft: scroller.scrollLeft,
            scrollWidth: scroller.scrollWidth - fixedWidthPx,
            clientWidth: scroller.clientWidth - fixedWidthPx,
          }),
        )
      }
    }

    updateThumb()
    scroller.addEventListener('scroll', updateThumb, { passive: true })
    const resizeObserver = new ResizeObserver(updateThumb)
    resizeObserver.observe(scroller)

    return () => {
      scroller.removeEventListener('scroll', updateThumb)
      resizeObserver.disconnect()
    }
  }, [scrollRef, contentKey, fixedWidthPx])

  return thumb
}

export { useScrollThumb }
