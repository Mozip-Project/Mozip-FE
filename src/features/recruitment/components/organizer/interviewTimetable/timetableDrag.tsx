import { useRef, type Ref } from 'react'
import GripVerticalIcon from '@/assets/icons/gripVertical.svg'
import { setTimetableDragData } from '@/features/recruitment/hooks/useTimetableDrag'
import type {
  TimetableApplicant,
  TimetableMoveItem,
} from '@/features/recruitment/types/interviewTimetable'
import { formatAvailability } from '@/features/recruitment/utils/interviewTimetable'
import { TimetableApplicantName } from './timetableApplicantName'
import type { TimetableMoveActions } from './timetableShared'

type TimetableDragGhostProps = {
  applicant: TimetableApplicant
  ref: Ref<HTMLSpanElement>
}

// 끄는 동안 커서를 따라가는 칩, 화면 밖에 두고 setDragImage로만 사용
function TimetableDragGhost({ applicant, ref }: TimetableDragGhostProps) {
  const availability = formatAvailability(applicant.availableTimes)

  return (
    <span
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed top-0 -left-full flex rotate-2 items-center gap-gap-s rounded-m border-2 border-brand-solid bg-brand-weak px-padding-s py-padding-xs whitespace-nowrap shadow-floating"
    >
      <GripVerticalIcon className="size-4 shrink-0 text-neutral-subtle" />
      <TimetableApplicantName applicant={applicant} />
      {availability && (
        <>
          <span className="h-3 shrink-0 border-l border-neutral-muted" />
          <span className="text-caption1 font-medium text-brand">{availability}</span>
        </>
      )}
    </span>
  )
}

type TimetableDragHandleProps = {
  applicant: TimetableApplicant
  item: TimetableMoveItem
  moveActions: TimetableMoveActions
}

// 끌어서 옮기거나, 눌러서 고른 뒤 칸을 눌러 옮김
function TimetableDragHandle({ applicant, item, moveActions }: TimetableDragHandleProps) {
  const ghostRef = useRef<HTMLSpanElement>(null)

  return (
    <>
      <button
        type="button"
        draggable
        aria-label={`${applicant.name} 옮기기`}
        aria-pressed={moveActions.isMoving(item)}
        onClick={() => moveActions.onToggleSelect(item)}
        onDragStart={(event) => {
          setTimetableDragData(event, applicant.name, ghostRef.current)
          moveActions.onStartDrag(item)
        }}
        onDragEnd={moveActions.onEndDrag}
        className="relative z-1 flex h-5 w-4 shrink-0 cursor-grab items-center justify-center rounded-xs text-neutral-subtle outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring focus-visible:outline-solid active:cursor-grabbing aria-pressed:text-brand"
      >
        <GripVerticalIcon aria-hidden className="size-4" />
      </button>
      <TimetableDragGhost ref={ghostRef} applicant={applicant} />
    </>
  )
}

export { TimetableDragGhost, TimetableDragHandle }
