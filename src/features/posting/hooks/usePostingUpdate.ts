import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useUpdatePostingMutation } from '@/features/posting/api/organizer/queries'
import { getPostingManageDetailPath } from '@/features/posting/routes'
import type { PostingCreateValues } from '@/features/posting/schemas/postingCreateValues'
import type { RecruitTimeLock } from '@/features/posting/types'
import {
  getFirstPublishErrorStepId,
  type PostingCreateStep,
} from '@/features/posting/utils/postingCreateSteps'
import {
  MAIN_IMAGE_MAX_SIDE_PX,
  toPublishedPostingInput,
  type DraftStepId,
} from '@/features/posting/utils/postingDraftInput'
import { ApiError } from '@/lib/apiError'
import { FileUploadError, uploadFile } from '@/lib/fileUpload'
import { compressImage } from '@/lib/imageCompression'
import { useToast } from '@/providers/toastProvider'

const UPDATE_FAILED_MESSAGE = '잠시 후 다시 시도해 주세요'
const UPLOAD_FAILED_MESSAGE = '대표 이미지를 올리지 못했어요. 잠시 후 다시 시도해 주세요'

type UsePostingUpdateParams = {
  postingId: string
  hasInterview: boolean
  stepIds: readonly PostingCreateStep['id'][]
  // 서버 검사에 걸린 단계로 이동
  onInvalidStep: (stepId: DraftStepId) => void
}

// 입력별 메시지가 있으면 모아서, 없으면 서버 메시지
function getUpdateErrorMessage(error: ApiError) {
  const messages = [...new Set(error.fieldErrors.map(({ message }) => message))]
  return messages.join(' ') || error.message
}

function usePostingUpdate({
  postingId,
  hasInterview,
  stepIds,
  onInvalidStep,
}: UsePostingUpdateParams) {
  const router = useRouter()
  const { mutateAsync } = useUpdatePostingMutation()
  const { showToast } = useToast()
  // 대표 이미지 업로드부터 수정 완료까지 중복 요청 방지
  const [isUpdating, setIsUpdating] = useState(false)

  function showUpdateError(error: unknown) {
    if (error instanceof FileUploadError) {
      showToast({ title: '수정하지 못했어요', description: UPLOAD_FAILED_MESSAGE, icon: 'error' })
      return
    }
    if (!(error instanceof ApiError)) {
      showToast({ title: '수정하지 못했어요', description: UPDATE_FAILED_MESSAGE, icon: 'error' })
      return
    }

    switch (error.code) {
      case 'POSTING_400': {
        const stepId = getFirstPublishErrorStepId(error.fieldErrors, stepIds)
        if (stepId) {
          onInvalidStep(stepId)
        }
        showToast({
          title: '수정하기 전에 확인해 주세요',
          description: getUpdateErrorMessage(error),
          icon: 'alert',
        })
        return
      }
      // 이미 지난 모집 시작 변경, 지난 시각으로 마감 변경
      case 'COMMON_400':
        onInvalidStep('schedule')
        showToast({
          title: '모집 일정을 확인해 주세요',
          description: getUpdateErrorMessage(error),
          icon: 'alert',
        })
        return
      case 'POSTING_409':
        showToast({ title: '종료된 공고는 수정할 수 없어요', icon: 'alert' })
        return
      default:
        showToast({
          title: '수정하지 못했어요',
          description: getUpdateErrorMessage(error),
          icon: 'error',
        })
    }
  }

  // 성공하면 공고 관리 화면으로 이동, 실패하면 false
  async function update(values: PostingCreateValues, recruitTimeLock: RecruitTimeLock) {
    setIsUpdating(true)
    try {
      const mainImageFileKey = values.mainImage
        ? (
            await uploadFile(
              await compressImage(values.mainImage, MAIN_IMAGE_MAX_SIDE_PX),
              'POSTING_IMAGE',
            )
          ).fileKey
        : undefined
      await mutateAsync({
        id: postingId,
        input: toPublishedPostingInput(values, hasInterview, {
          mainImageFileKey,
          recruitTimeLock,
        }),
      })
      showToast({ title: '공고를 수정했어요' })
      router.push(getPostingManageDetailPath(postingId))
      return true
    } catch (error) {
      showUpdateError(error)
      return false
    } finally {
      setIsUpdating(false)
    }
  }

  return { update, isUpdating }
}

export { usePostingUpdate }
