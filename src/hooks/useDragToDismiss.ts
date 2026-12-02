'use client'

import { useEffect, useRef, type PointerEvent } from 'react'

// 시트 높이 대비 이만큼 내리면 닫힘
const DISMISS_DISTANCE_RATIO = 0.3
// 짧게 끌어도 빠르게 내리면 닫힘
const DISMISS_VELOCITY_PX_PER_MS = 0.5
// 멈췄다 놓으면 마지막 속도 무시
const VELOCITY_STALE_MS = 100

type DragState = {
  pointerId: number
  startY: number
  lastY: number
  lastTime: number
  velocityPxPerMs: number
}

// 손잡이를 아래로 끌어 닫기, 이동은 렌더 없이 대상 요소의 translate로 처리
function useDragToDismiss<T extends HTMLElement>(isOpen: boolean, onDismiss: () => void) {
  const targetRef = useRef<T>(null)
  const dragRef = useRef<DragState | null>(null)

  // 끄는 중 Esc 등으로 닫히거나 닫힘 애니메이션 중 다시 열 때 남은 상태·위치 초기화
  useEffect(() => {
    if (isOpen) {
      dragRef.current = null
      delete targetRef.current?.dataset.dragging
      targetRef.current?.style.removeProperty('translate')
    }
  }, [isOpen])

  function getOffsetY(clientY: number, drag: DragState) {
    return Math.max(0, clientY - drag.startY)
  }

  function endDrag() {
    dragRef.current = null
    delete targetRef.current?.dataset.dragging
  }

  function handlePointerDown(event: PointerEvent<HTMLElement>) {
    const isMainButton = event.pointerType !== 'mouse' || event.button === 0
    // 닫기 버튼 등은 pointer capture로 click이 막히지 않게 제외
    const isOnControl = event.target instanceof Element && event.target.closest('button, a')

    if (!event.isPrimary || !isMainButton || isOnControl || !targetRef.current) {
      return
    }

    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      lastY: event.clientY,
      lastTime: event.timeStamp,
      velocityPxPerMs: 0,
    }
    targetRef.current.dataset.dragging = ''
  }

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    const drag = dragRef.current
    const target = targetRef.current

    if (!drag || !target || event.pointerId !== drag.pointerId) {
      return
    }

    const elapsedMs = event.timeStamp - drag.lastTime

    if (elapsedMs > 0) {
      drag.velocityPxPerMs = (event.clientY - drag.lastY) / elapsedMs
    }
    drag.lastY = event.clientY
    drag.lastTime = event.timeStamp
    target.style.translate = `0 ${getOffsetY(event.clientY, drag)}px`
  }

  function handlePointerUp(event: PointerEvent<HTMLElement>) {
    const drag = dragRef.current
    const target = targetRef.current

    if (!drag || !target || event.pointerId !== drag.pointerId) {
      return
    }

    const isFarEnough =
      getOffsetY(event.clientY, drag) > target.offsetHeight * DISMISS_DISTANCE_RATIO
    const isMovingAtRelease = event.timeStamp - drag.lastTime < VELOCITY_STALE_MS
    const isFastEnough = isMovingAtRelease && drag.velocityPxPerMs > DISMISS_VELOCITY_PX_PER_MS
    endDrag()

    // 닫힐 때는 끈 위치에서 이어서 내려가도록 translate 유지
    if (isFarEnough || isFastEnough) {
      onDismiss()
      return
    }

    target.style.removeProperty('translate')
  }

  function handlePointerCancel() {
    endDrag()
    targetRef.current?.style.removeProperty('translate')
  }

  return {
    targetRef,
    dragHandleProps: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerUp,
      onPointerCancel: handlePointerCancel,
    },
  }
}

export { useDragToDismiss }
