import { useRef } from 'react'
import GripVerticalIcon from '@/assets/icons/gripVertical.svg'
import InfoIcon from '@/assets/icons/info.svg'
import { Button } from '@/components/ui/Button/button'
import { InfoPopover } from '@/components/ui/InfoPopover/infoPopover'
import type { ActiveMove } from '@/features/recruitment/hooks/useInterviewTimetable'
import {
  setTimetableDragData,
  useTimetableDropTarget,
} from '@/features/recruitment/hooks/useTimetableDrag'
import type {
  TimetableApplicant,
  TimetableMoveItem,
} from '@/features/recruitment/types/interviewTimetable'
import { formatAvailability } from '@/features/recruitment/utils/interviewTimetable'
import { cn } from '@/lib/utils'
import { TimetableApplicantName } from './timetableApplicantName'
import { TimetableDragGhost } from './timetableDrag'
import { FOCUS_RING_CLASS, type TimetableMoveActions } from './timetableShared'

type UnassignedChipProps = {
  applicant: TimetableApplicant
  moveActions: TimetableMoveActions
}

// 누르면 가능한 빈 칸 강조, 끌어서 놓아도 배정
function UnassignedChip({ applicant, moveActions }: UnassignedChipProps) {
  const ghostRef = useRef<HTMLSpanElement>(null)
  const item: TimetableMoveItem = { applicantIds: [applicant.id], fromInterviewId: null }
  const isSelected = moveActions.isMoving(item)
  const availability = formatAvailability(applicant.availableTimes)

  return (
    <>
      <button
        type="button"
        draggable
        data-track-target="timetable_unassigned_select"
        aria-pressed={isSelected}
        onClick={() => moveActions.onToggleSelect(item)}
        onDragStart={(event) => {
          setTimetableDragData(event, applicant.name, ghostRef.current)
          moveActions.onStartDrag(item)
        }}
        onDragEnd={moveActions.onEndDrag}
        className={cn(
          // Figma 선택 칩은 테두리 2px만큼 커짐(219×38 → 221×40)
          'flex max-w-full cursor-grab items-center gap-gap-s rounded-m px-padding-s py-padding-xs active:cursor-grabbing',
          FOCUS_RING_CLASS,
          isSelected
            ? 'border-2 border-brand-solid bg-brand-weak'
            : 'border border-neutral-muted bg-layer-default hover:bg-layer-default-pressed',
        )}
      >
        <GripVerticalIcon aria-hidden className="size-4 shrink-0 text-neutral-subtle" />
        <TimetableApplicantName applicant={applicant} />
        {availability && (
          <>
            <span aria-hidden className="h-3 shrink-0 border-l border-neutral-muted" />
            <span className="truncate text-caption1 font-medium text-brand">{availability}</span>
          </>
        )}
      </button>
      <TimetableDragGhost ref={ghostRef} applicant={applicant} />
    </>
  )
}

type UnassignedBarProps = {
  applicants: TimetableApplicant[]
  activeMove: ActiveMove | null
  moveActions: TimetableMoveActions
}

// 배정된 카드를 옮기는 동안은 0명이어도 되돌릴 자리로 표시
function UnassignedBar({ applicants, activeMove, moveActions }: UnassignedBarProps) {
  const isMovingAssigned = activeMove !== null && activeMove.item.fromInterviewId !== null
  const { isOver, dropTargetProps } = useTimetableDropTarget(
    isMovingAssigned && activeMove.mode === 'drag',
    () => moveActions.onMoveTo({ type: 'unassigned' }),
  )

  if (applicants.length === 0 && !isMovingAssigned) {
    return null
  }

  return (
    <div
      {...dropTargetProps}
      className={cn(
        'flex flex-wrap items-center gap-x-gap-m gap-y-gap-s rounded-l bg-warning-weak px-padding-m py-padding-s',
        isOver && 'ring-2 ring-(--border-color-brand-solid) ring-inset',
      )}
    >
      <div className="flex shrink-0 items-center gap-gap-xs text-label1 font-semibold text-warning">
        <span>미배정</span> <span>{applicants.length}명</span>
        <InfoPopover
          sideOffset={8}
          title="지원자와 일정을 맞춘 뒤 표에 직접 배정해 주세요"
          description="다른 지원자가 있는 시간에 배정하면 그룹 면접으로 진행되고, [+ 면접 추가]로 자리를 늘릴 수도 있어요."
          trigger={
            <button
              type="button"
              aria-label="미배정 안내"
              className={cn(
                'flex size-4 cursor-pointer items-center justify-center rounded-full',
                FOCUS_RING_CLASS,
              )}
            >
              <InfoIcon aria-hidden className="size-4" />
            </button>
          }
        />
      </div>
      {applicants.length > 0 && (
        <>
          <span aria-hidden className="h-4 shrink-0 border-l border-neutral-muted" />
          <ul aria-label="미배정 지원자" className="flex min-w-0 flex-wrap items-center gap-gap-s">
            {applicants.map((applicant) => (
              <li key={applicant.id} className="min-w-0">
                <UnassignedChip applicant={applicant} moveActions={moveActions} />
              </li>
            ))}
          </ul>
        </>
      )}
      {isMovingAssigned && activeMove.mode === 'select' && (
        <Button
          variant="tertiary"
          size="s"
          className="ml-auto"
          onClick={() => moveActions.onMoveTo({ type: 'unassigned' })}
        >
          미배정으로 되돌리기
        </Button>
      )}
    </div>
  )
}

export { UnassignedBar }
