import { zodResolver } from '@hookform/resolvers/zod'
import { useRef } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import type { PostingPosition } from '@/features/posting/types'
import { useUploadApplicationPhotoMutation } from '@/features/recruitment/api/applicant/queries'
import {
  createApplicationInfoSchema,
  EMPTY_APPLICATION_INFO,
  type ApplicationInfoValues,
} from '@/features/recruitment/schemas/applicationInfoSchema'
import { useToast } from '@/providers/toastProvider'

type UseApplicationInfoFormParams = {
  // null은 포지션 없는 모집
  positions: readonly PostingPosition[] | null
  requiresProfilePhoto: boolean
  // 이어 쓰는 지원서에서 불러온 포지션·학과·학년
  initialInfo: Omit<ApplicationInfoValues, 'photo' | 'photoFileKey'>
  // 이어 쓰는 지원서나 마이페이지 사진 키
  savedPhotoFileKey: string | null
}

// 지원서 1단계(포지션·학과·학년·사진) 폼과 사진 업로드
function useApplicationInfoForm({
  positions,
  requiresProfilePhoto,
  initialInfo,
  savedPhotoFileKey,
}: UseApplicationInfoFormParams) {
  const infoSchema = createApplicationInfoSchema({
    selectablePositionIds:
      positions?.filter((position) => position.appliedAt === null).map((position) => position.id) ??
      null,
    requiresProfilePhoto,
  })
  // 한 번 벗어난 필드부터 에러 표시
  const infoForm = useForm<ApplicationInfoValues>({
    mode: 'onTouched',
    resolver: zodResolver(infoSchema),
    defaultValues: { ...EMPTY_APPLICATION_INFO, ...initialInfo, photoFileKey: savedPhotoFileKey },
  })
  const infoValues = useWatch({ control: infoForm.control })
  const { setValue } = infoForm

  const { mutateAsync: upload, isPending: isPhotoUploading } = useUploadApplicationPhotoMutation()
  const { showToast } = useToast()
  // 연달아 고르면 마지막에 고른 사진 결과만 반영
  const latestPhotoRef = useRef<File | null>(null)
  // 실패하면 마지막으로 올린 사진으로 되돌림
  const uploadedPhotoRef = useRef<File | null>(null)

  async function uploadPhoto(file: File) {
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
    void uploadPhoto(file)
  }

  return {
    infoForm,
    infoValues,
    isInfoComplete: infoSchema.safeParse(infoValues).success,
    selectPhoto,
    isPhotoUploading,
  }
}

export { useApplicationInfoForm }
