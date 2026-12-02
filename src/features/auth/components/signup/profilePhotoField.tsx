'use client'

import { useId } from 'react'
import { useController, type Control } from 'react-hook-form'
import UploadIcon from '@/assets/icons/upload.svg'
import { Avatar } from '@/components/ui/Avatar/avatar'
import { Button } from '@/components/ui/Button/button'
import type { SignupValues } from '@/features/auth/types'
import { useImageFilePicker, type ImageFileRule } from '@/hooks/useImageFilePicker'
import { useObjectUrl } from '@/hooks/useObjectUrl'

const PHOTO_REJECTED_MESSAGE = '10MB 이하의 JPG · PNG 파일만 올릴 수 있어요.'
// Figma 기준, 서버 PROFILE_IMAGE는 12-03 기준 5MB라 10MB로 올리기를 백엔드에 요청함. 두 거절 사유 모두 같은 문구
const PROFILE_PHOTO_RULE = {
  acceptedTypes: ['image/png', 'image/jpeg'],
  invalidTypeMessage: PHOTO_REJECTED_MESSAGE,
  maxSizeBytes: 10 * 1024 * 1024,
  oversizedMessage: PHOTO_REJECTED_MESSAGE,
} satisfies ImageFileRule

type ProfilePhotoFieldProps = {
  control: Control<SignupValues>
}

function ProfilePhotoField({ control }: ProfilePhotoFieldProps) {
  const { field } = useController({ control, name: 'profileImage' })
  const previewUrl = useObjectUrl(field.value)
  const imagePicker = useImageFilePicker(field.onChange, PROFILE_PHOTO_RULE)
  const titleId = useId()
  const helperId = useId()
  const hasError = imagePicker.errorMessage !== null

  return (
    <div role="group" aria-labelledby={titleId} className="flex flex-col gap-gap-m">
      <p id={titleId} className="text-label1 font-semibold text-neutral">
        프로필 사진 (선택)
      </p>
      <div className="flex items-center gap-gap-l">
        <Avatar size={72} src={previewUrl} />
        <Button
          asChild
          variant="secondary"
          size="s"
          className="has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus-ring has-focus-visible:outline-solid"
        >
          <label>
            <UploadIcon aria-hidden className="size-4" />
            이미지 업로드
            <input
              {...imagePicker.inputProps}
              aria-invalid={hasError}
              aria-describedby={helperId}
              className="sr-only"
            />
          </label>
        </Button>
      </div>
      {hasError ? (
        <p id={helperId} role="alert" className="text-caption1 font-normal text-critical">
          {imagePicker.errorMessage}
        </p>
      ) : (
        <div id={helperId} className="flex flex-col gap-gap-xxs text-caption1 text-neutral-subtle">
          <p>나중에 마이페이지 › 계정 설정에서 넣거나 바꿀 수 있어요.</p>
          <p>JPG · PNG · 최대 10MB</p>
        </div>
      )}
    </div>
  )
}

export { ProfilePhotoField }
