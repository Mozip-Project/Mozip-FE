import { useRef, useState } from 'react'
import { useInterviewTimetableMutations } from '@/features/recruitment/api/organizer/queries'
import type { InterviewTimetable } from '@/features/recruitment/types/interviewTimetable'
import {
  findInterviewIdAt,
  toInterviewTimetable,
  type TimetableStatus,
} from '@/features/recruitment/utils/interviewTimetableResponse'
import {
  getTimetableOperations,
  type TimetableOperation,
} from '@/features/recruitment/utils/interviewTimetableSync'
import type { InterviewTimetableFieldsFragment } from '@/gql/graphql'
import { useToast } from '@/providers/toastProvider'

// TODO: 저장 실패 안내 문구 디자이너 확인
const SAVE_FAILED_MESSAGE = '저장하지 못해 타임테이블을 다시 불러왔어요'

type UseInterviewTimetableSyncOptions = {
  postingId: string
  // 생성 응답의 서버 id로 화면의 옛 id(임시 id, 앞선 응답의 서버 id) 교체
  onInterviewCreated: (staleIds: string[], serverId: string) => void
  // 실패·다시 생성·수정 취소 후 서버 값으로 화면 교체
  onReset: (timetable: InterviewTimetable, status: TimetableStatus) => void
}

// 화면 변경을 순서대로 서버에 반영, 하나라도 실패하면 남은 호출을 버리고 서버 값으로 되돌림
function useInterviewTimetableSync({
  postingId,
  onInterviewCreated,
  onReset,
}: UseInterviewTimetableSyncOptions) {
  const { showToast } = useToast()
  const { generate, addTrack, update, confirm, startEdit, cancelEdit, reload } =
    useInterviewTimetableMutations(postingId)
  const queueRef = useRef(Promise.resolve())
  // 실패하면 올려서 그 전에 쌓인 호출을 건너뜀
  const generationRef = useRef(0)
  // 앞선 생성이 끝나기 전에 쌓인 호출은 임시 id를 들고 있어 실행 때 서버 id로 바꿈
  const serverIdsRef = useRef(new Map<string, string>())
  // 다시 생성·수정 취소 응답이 화면을 통째로 바꾸기 전까지 표 조작을 막아 화면과 서버 어긋남 방지
  const [isResetting, setIsResetting] = useState(false)

  function toServerId(id: string) {
    return serverIdsRef.current.get(id) ?? id
  }

  function resetTo(fields: InterviewTimetableFieldsFragment) {
    const { timetable, status } = toInterviewTimetable(fields)
    serverIdsRef.current.clear()
    onReset(timetable, status)
  }

  // 앞선 호출이 끝난 뒤 실행, 성공 여부를 돌려줌
  function enqueue(task: () => Promise<void>) {
    const generation = generationRef.current
    const result = queueRef.current.then(async () => {
      if (generation !== generationRef.current) {
        return false
      }
      try {
        await task()
        return true
      } catch {
        generationRef.current += 1
        showToast({ title: SAVE_FAILED_MESSAGE, icon: 'error' })
        await reload()
          .then(resetTo)
          .catch(() => undefined)
        return false
      }
    })
    queueRef.current = result.then(() => undefined)
    return result
  }

  async function runOperation(operation: TimetableOperation) {
    switch (operation.type) {
      case 'addTrack':
        await addTrack.mutateAsync()
        return
      case 'update':
        await update.mutateAsync({ ...operation.input, id: toServerId(operation.interviewId) })
        return
      case 'create': {
        const timetable = await update.mutateAsync(operation.input)
        const createdId = findInterviewIdAt(timetable, operation.slot)
        // 못 찾으면 실패로 보고 서버 값으로 되돌림
        if (!createdId) {
          throw new Error('생성한 면접 칸을 응답에서 찾지 못함')
        }
        const previousServerId = serverIdsRef.current.get(operation.localId)
        serverIdsRef.current.set(operation.localId, createdId)
        onInterviewCreated(
          previousServerId ? [operation.localId, previousServerId] : [operation.localId],
          createdId,
        )
        return
      }
    }
  }

  function syncChange(prev: InterviewTimetable, next: InterviewTimetable) {
    const operations = getTimetableOperations(prev, next)
    if (operations.length === 0) {
      return
    }
    void enqueue(async () => {
      for (const operation of operations) {
        await runOperation(operation)
      }
    })
  }

  function enqueueReset(task: () => Promise<void>) {
    setIsResetting(true)
    void enqueue(task).finally(() => setIsResetting(false))
  }

  function regenerate() {
    enqueueReset(async () => resetTo(await generate.mutateAsync()))
  }

  function confirmTimetable() {
    return enqueue(async () => {
      await confirm.mutateAsync()
    })
  }

  function startTimetableEdit() {
    void enqueue(async () => {
      await startEdit.mutateAsync()
    })
  }

  function cancelTimetableEdit() {
    enqueueReset(async () => resetTo(await cancelEdit.mutateAsync()))
  }

  return {
    isResetting,
    syncChange,
    regenerate,
    confirm: confirmTimetable,
    startEdit: startTimetableEdit,
    cancelEdit: cancelTimetableEdit,
  }
}

export { useInterviewTimetableSync }
