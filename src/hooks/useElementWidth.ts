import { useLayoutEffect, useState, type RefObject } from 'react'

// 측정 전에는 null
function useElementWidth(ref: RefObject<HTMLElement | null>) {
  const [width, setWidth] = useState<number | null>(null)

  useLayoutEffect(() => {
    const element = ref.current
    if (!element) {
      return
    }

    const updateWidth = () => setWidth(element.clientWidth)
    updateWidth()
    const resizeObserver = new ResizeObserver(updateWidth)
    resizeObserver.observe(element)
    return () => resizeObserver.disconnect()
  }, [ref])

  return width
}

export { useElementWidth }
