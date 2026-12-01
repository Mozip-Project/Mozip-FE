import { useEffect, useState } from 'react'
import type {
  InterviewTimetable,
  TimetableApplicant,
  TimetableMoveItem,
  TimetableMoveTarget,
} from '@/features/recruitment/types/interviewTimetable'
import {
  addTrack,
  getAvailableEmptySlotKeys,
  getDatesOfSlotKeys,
  getDatesWithUnassignedApplicants,
  getInterviewsWithoutInterviewers,
  getInterviewsWithoutLocation,
  getUsedLocations,
  moveApplicants,
  setInterviewLocation,
  setInterviewers,
  setTrackLocation,
} from '@/features/recruitment/utils/interviewTimetable'
import type { TimetableStatus } from '@/features/recruitment/utils/interviewTimetableResponse'
import { replaceInterviewId } from '@/features/recruitment/utils/interviewTimetableSync'
import { useInterviewTimetableSync } from './useInterviewTimetableSync'

// drag: 끄는 중, select: 칩·핸들을 눌러 고른 뒤 칸을 눌러 배정
type TimetableMoveMode = 'drag' | 'select'

// assign: 확정 전 배정, view: 확정 후 보기·장소 입력, edit: 확정 후 수정
type TimetableMode = 'assign' | 'view' | 'edit'

type ActiveMove = {
  item: TimetableMoveItem
  mode: TimetableMoveMode
}

function isSameMoveItem(a: TimetableMoveItem, b: TimetableMoveItem) {
  return (
    a.fromInterviewId === b.fromInterviewId &&
    a.applicantIds.length === b.applicantIds.length &&
    a.applicantIds.every((id) => b.applicantIds.includes(id))
  )
}

function getTimetableMode(isConfirmed: boolean, isEditing: boolean): TimetableMode {
  if (!isConfirmed) {
    return 'assign'
  }
  return isEditing ? 'edit' : 'view'
}

type UseInterviewTimetableOptions = {
  postingId: string
  initialTimetable: InterviewTimetable
  initialStatus: TimetableStatus
  applicants: TimetableApplicant[]
}

// 화면을 먼저 바꾸고 서버 반영은 뒤에서 순서대로, 실패하면 서버 값으로 되돌림
function useInterviewTimetable({
  postingId,
  initialTimetable,
  initialStatus,
  applicants,
}: UseInterviewTimetableOptions) {
  const [timetable, setTimetable] = useState(initialTimetable)
  const [selectedDate, setSelectedDate] = useState(initialTimetable.days[0]?.date ?? '')
  const [activeMove, setActiveMove] = useState<ActiveMove | null>(null)
  const [status, setStatus] = useState(initialStatus)
  const isSelecting = activeMove?.mode === 'select'
  const sync = useInterviewTimetableSync({
    postingId,
    onInterviewCreated: (staleIds, serverId) => {
      setTimetable((current) => replaceInterviewId(current, staleIds, serverId))
      // 응답 전에 고른 카드도 서버 id로 이어서 옮기도록 선택 유지
      setActiveMove((current) => {
        const fromInterviewId = current?.item.fromInterviewId
        return current && fromInterviewId && staleIds.includes(fromInterviewId)
          ? { ...current, item: { ...current.item, fromInterviewId: serverId } }
          : current
      })
    },
    onReset: (serverTimetable, serverStatus) => {
      setActiveMove(null)
      setTimetable(serverTimetable)
      setStatus(serverStatus)
    },
  })

  function changeTimetable(getNext: (current: InterviewTimetable) => InterviewTimetable) {
    if (sync.isResetting) {
      return
    }
    const next = getNext(timetable)
    if (next === timetable) {
      return
    }
    setTimetable(next)
    sync.syncChange(timetable, next)
  }

  const applicantsById = new Map(applicants.map((applicant) => [applicant.id, applicant]))
  const movingApplicants = (activeMove?.item.applicantIds ?? []).flatMap((id) => {
    const applicant = applicantsById.get(id)
    return applicant ? [applicant] : []
  })
  const availableSlotKeys = getAvailableEmptySlotKeys(timetable, movingApplicants)
  const interviewsWithoutInterviewers = getInterviewsWithoutInterviewers(timetable)
  // 그날 확정을 막는 항목: 미배정 지원자가 가능한 날짜, 면접관 없는 면접이 있는 날짜
  const blockedDates = new Set([
    ...getDatesWithUnassignedApplicants(timetable, applicantsById),
    ...interviewsWithoutInterviewers.map(({ date }) => date),
  ])

  useEffect(() => {
    if (!isSelecting) {
      return
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setActiveMove(null)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isSelecting])

  function startDrag(item: TimetableMoveItem) {
    if (sync.isResetting) {
      return
    }
    setActiveMove({ item, mode: 'drag' })
  }

  function toggleSelect(item: TimetableMoveItem) {
    if (sync.isResetting) {
      return
    }
    setActiveMove((current) =>
      current?.mode === 'select' && isSameMoveItem(current.item, item)
        ? null
        : { item, mode: 'select' },
    )
  }

  function cancelMove() {
    setActiveMove(null)
  }

  function moveTo(target: TimetableMoveTarget) {
    if (!activeMove) {
      return
    }

    const { item } = activeMove
    changeTimetable((current) => moveApplicants(current, item, target, crypto.randomUUID()))
    setActiveMove(null)
  }

  function isMoving(item: TimetableMoveItem) {
    return activeMove !== null && isSameMoveItem(activeMove.item, item)
  }

  return {
    timetable,
    applicantsById,
    selectedDate,
    selectDate: setSelectedDate,
    activeMove,
    availableSlotKeys,
    datesWithAvailableSlot: getDatesOfSlotKeys(timetable, availableSlotKeys),
    blockedDates,
    missingInterviewerCount: interviewsWithoutInterviewers.length,
    startDrag,
    toggleSelect,
    cancelMove,
    moveTo,
    isMoving,
    addTrack: (date: string) => changeTimetable((current) => addTrack(current, date)),
    changeInterviewers: (interviewId: string, interviewerIds: string[]) =>
      changeTimetable((current) => setInterviewers(current, interviewId, interviewerIds)),
    regenerate: () => {
      // 옛 배정 기준으로 고른 이동이 새 배정에 적용되지 않도록 취소
      setActiveMove(null)
      sync.regenerate()
    },
    missingLocationCount: getInterviewsWithoutLocation(timetable).length,
    usedLocations: getUsedLocations(timetable),
    changeInterviewLocation: (interviewId: string, location: string) =>
      changeTimetable((current) => setInterviewLocation(current, interviewId, location)),
    changeTrackLocation: (track: number, location: string) =>
      changeTimetable((current) => setTrackLocation(current, track, location)),
    mode: getTimetableMode(status.isConfirmed, status.isEditing),
    // 서버가 확정을 거절할 수 있어 성공한 뒤에 화면 전환, 성공 여부를 돌려줌
    confirm: async () => {
      setActiveMove(null)
      const isSaved = await sync.confirm()
      if (isSaved) {
        setStatus({ isConfirmed: true, isEditing: false })
      }
      return isSaved
    },
    startEdit: () => {
      setStatus((current) => ({ ...current, isEditing: true }))
      sync.startEdit()
    },
    // 고친 내용은 서버가 되돌려 응답으로 화면 교체
    cancelEdit: () => {
      setActiveMove(null)
      setStatus((current) => ({ ...current, isEditing: false }))
      sync.cancelEdit()
    },
  }
}

export { useInterviewTimetable }
export type { ActiveMove, TimetableMode, TimetableMoveMode }
