import { useState, type MouseEvent, type PointerEvent } from 'react'
import {
  applySlotRange,
  getSlotKey,
  getSlotRangeKeys,
  isSamePosition,
  type SlotPosition,
} from '@/features/posting/utils/interviewTimetable'

type DragState = { from: SlotPosition; to: SlotPosition; isSelecting: boolean }

type UseSlotDragSelectionParams = {
  dates: string[]
  selectedSlots: string[]
  onSelectedSlotsChange: (slots: string[]) => void
}

// 칸 버튼의 data-date-index·data-slot-index로 시간표 위치를 읽음
function getSlotPosition(target: EventTarget | null): SlotPosition | null {
  if (!(target instanceof HTMLElement)) {
    return null
  }
  const cell = target.closest<HTMLElement>('[data-slot-index]')
  if (!cell) {
    return null
  }
  return {
    dateIndex: Number(cell.dataset.dateIndex),
    slotIndex: Number(cell.dataset.slotIndex),
  }
}

function useSlotDragSelection({
  dates,
  selectedSlots,
  onSelectedSlotsChange,
}: UseSlotDragSelectionParams) {
  const [drag, setDrag] = useState<DragState | null>(null)
  const selectedSet = new Set(selectedSlots)
  const dragRange = new Set(drag ? getSlotRangeKeys(dates, drag.from, drag.to) : [])

  function isSlotSaved(key: string) {
    return selectedSet.has(key)
  }

  // 드래그 중인 범위는 놓기 전에도 선택·해제된 모습으로 표시
  function isSlotSelected(key: string) {
    if (dragRange.has(key) && drag) {
      return drag.isSelecting
    }
    return selectedSet.has(key)
  }

  function handlePointerDown(event: PointerEvent<HTMLElement>) {
    const position = getSlotPosition(event.target)
    if (!position || event.button !== 0) {
      return
    }
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    const key = getSlotKey(dates, position)
    setDrag({ from: position, to: position, isSelecting: !selectedSet.has(key) })
  }

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    if (!drag) {
      return
    }
    // 포인터 캡처 중에는 이벤트 대상이 고정돼 좌표로 현재 칸 탐색
    const position = getSlotPosition(document.elementFromPoint(event.clientX, event.clientY))
    if (position && !isSamePosition(position, drag.to)) {
      setDrag({ ...drag, to: position })
    }
  }

  function handlePointerUp() {
    if (!drag) {
      return
    }
    onSelectedSlotsChange(
      applySlotRange(selectedSlots, getSlotRangeKeys(dates, drag.from, drag.to), drag.isSelecting),
    )
    setDrag(null)
  }

  function handlePointerCancel() {
    setDrag(null)
  }

  // 포인터 선택은 드래그로 처리, 키보드(Enter·Space)만 한 칸씩 토글
  function handleKeyboardToggle(event: MouseEvent<HTMLButtonElement>, key: string) {
    if (event.detail !== 0) {
      return
    }
    onSelectedSlotsChange(applySlotRange(selectedSlots, [key], !selectedSet.has(key)))
  }

  return {
    isSlotSaved,
    isSlotSelected,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handlePointerCancel,
    handleKeyboardToggle,
  }
}

export { useSlotDragSelection }
