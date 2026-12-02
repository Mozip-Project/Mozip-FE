import { useRef } from 'react'
import { useUploadApplicationPhotoMutation } from '@/features/recruitment/api/applicant/queries'
import type { ApplicationInfoValues } from '@/features/recruitment/schemas/applicationInfoSchema'
import { useToast } from '@/providers/toastProvider'
import type { UseFormReturn } from 'react-hook-form'

function useApplicationPhotoUpload({ setValue }: UseFormReturn<ApplicationInfoValues>) {
  const { mutateAsync: upload, isPending: isPhotoUploading } = useUploadApplicationPhotoMutation()
  const { showToast } = useToast()
  // 연달아 고르면 마지막에 고른 사진 결과만 반영
  const latestPhotoRef = useRef<File | null>(null)
  // 실패하면 마지막으로 올린 사진으로 되돌림
  const uploadedPhotoRef = useRef<File | null>(null)

  async function uploadAndUpdate(file: File) {
    latestPhotoRef.current = file
    setValue('photo', file)

    try {
      const fileKey = await upload(file)
      if (latestPhotoRef.current === file) {
        uploadedPhotoRef.current = file
        setValue('photoFileKey', fileKey, { shouldDirty: true, shouldValidate: true })
      }
    } catch {
      if (latestPhotoRef.current !== file) {
        return
      }
      setValue('photo', uploadedPhotoRef.current)
      showToast({
        title: '사진을 올리지 못했어요. 잠시 후 다시 시도해 주세요.',
        icon: 'error',
      })
    }
  }

  // 업로드 결과는 폼에 반영하므로 호출한 쪽은 기다리지 않음
  function selectPhoto(file: File) {
    void uploadAndUpdate(file)
  }

  return { selectPhoto, isPhotoUploading }
}

export { useApplicationPhotoUpload }
