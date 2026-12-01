import { useState, type DragEvent, type RefObject } from 'react'
import { getDropIndex } from '@/utils/dropIndex'

type UseDragReorderParams = {
  listRef: RefObject<HTMLOListElement | null>
  onMove: (fromIndex: number, toIndex: number) => void
}

function useDragReorder({ listRef, onMove }: UseDragReorderParams) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null)
  // 끌어다 놓을 자리. 0은 첫 항목 앞, 항목 수는 마지막 항목 뒤
  const [dropIndex, setDropIndex] = useState<number | null>(null)

  function handleDragStart(event: DragEvent<HTMLElement>, index: number) {
    event.dataTransfer.effectAllowed = 'move'
    // Firefox는 전달 데이터가 있어야 드래그 시작
    event.dataTransfer.setData('text/plain', '')
    setDraggedIndex(index)
  }

  // 항목 사이 간격·오른쪽 여백에서도 포인터 높이로 놓을 자리를 다시 계산
  function handleDragOver(event: DragEvent<HTMLOListElement>) {
    if (draggedIndex === null) {
      return
    }
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
    const itemCenters = Array.from(listRef.current?.children ?? [], (item) => {
      const { top, height } = item.getBoundingClientRect()
      return top + height / 2
    })
    setDropIndex(getDropIndex(itemCenters, event.clientY))
  }

  // 목록 안 입력칸에 글자를 끌어다 놓는 기본 동작은 유지
  function handleDrop(event: DragEvent<HTMLOListElement>) {
    if (draggedIndex === null) {
      return
    }
    event.preventDefault()
    if (dropIndex !== null) {
      // 뒤로 옮기면 빠진 자기 자리만큼 한 칸 앞
      onMove(draggedIndex, dropIndex > draggedIndex ? dropIndex - 1 : dropIndex)
    }
    handleDragEnd()
  }

  function handleDragEnd() {
    setDraggedIndex(null)
    setDropIndex(null)
  }

  // 제자리에 놓는 위치는 표시 안 함
  function isDropTarget(position: number) {
    return (
      draggedIndex !== null &&
      dropIndex === position &&
      position !== draggedIndex &&
      position !== draggedIndex + 1
    )
  }

  return {
    isDragging: draggedIndex !== null,
    isDropTarget,
    handleDragStart,
    handleDragOver,
    handleDrop,
    handleDragEnd,
  }
}

export { useDragReorder }
