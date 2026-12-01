import { useRef } from 'react'
import {
  usePostingDraftSave,
  type SavedPostingDraft,
} from '@/features/posting/hooks/usePostingDraftSave'
import type { PostingCreateValues } from '@/features/posting/schemas/postingCreateValues'
import type { PostingCreateStep } from '@/features/posting/utils/postingCreateSteps'
import type { DraftStepId } from '@/features/posting/utils/postingDraftInput'
import type { UseFormGetValues } from 'react-hook-form'

type StepId = PostingCreateStep['id']

type UsePostingStepSaveParams = {
  steps: readonly PostingCreateStep[]
  organizationId: string | null
  hasInterview: boolean
  savedDraft?: SavedPostingDraft
  getValues: UseFormGetValues<PostingCreateValues>
}

// 단계마다 임시 저장, 저장 없이 떠난 단계는 기록해 두었다가 임시 저장·게시 전에 저장
function usePostingStepSave({
  steps,
  organizationId,
  hasInterview,
  savedDraft,
  getValues,
}: UsePostingStepSaveParams) {
  const draftSave = usePostingDraftSave({ organizationId, hasInterview, savedDraft })
  // 보고 있는 단계와 뒤로가기·앞으로가기로 저장 없이 떠난 단계
  const unsavedStepIdsRef = useRef(new Set<DraftStepId>())

  // 검토 단계는 입력이 없어 저장할 값 없음
  function markUnsaved(stepId: StepId | undefined) {
    if (stepId && stepId !== 'review') {
      unsavedStepIdsRef.current.add(stepId)
    }
  }

  async function saveStep(stepId: StepId | undefined) {
    if (!stepId || stepId === 'review') {
      return true
    }
    if (!(await draftSave.saveStep(stepId, getValues()))) {
      return false
    }
    unsavedStepIdsRef.current.delete(stepId)
    return true
  }

  // 포지션 id를 앞 단계 저장 결과로 맞추도록 단계 순서대로 저장, 실패한 단계 순서를 반환하고 다 저장하면 null
  async function saveUnsavedSteps() {
    for (const [index, { id }] of steps.entries()) {
      if (id === 'review' || !unsavedStepIdsRef.current.has(id)) {
        continue
      }
      if (!(await saveStep(id))) {
        return index
      }
    }
    return null
  }

  return {
    postingId: draftSave.postingId,
    saveState: draftSave.saveState,
    isSaving: draftSave.isSaving,
    canSave: draftSave.canSave,
    markUnsaved,
    saveStep,
    saveUnsavedSteps,
  }
}

export { usePostingStepSave }
