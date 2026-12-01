'use client'

import { useId } from 'react'
import UploadIcon from '@/assets/icons/upload.svg'
import { Avatar } from '@/components/ui/Avatar/avatar'
import { Button } from '@/components/ui/Button/button'
import { COMING_SOON_TOAST, useToast } from '@/providers/toastProvider'

// TODO: 사진 저장 API(가입 필드·업로드 purpose·updateProfile)가 생기면 파일 선택·미리보기 연결
function ProfilePhotoField() {
  const { showToast } = useToast()
  const titleId = useId()

  return (
    <div role="group" aria-labelledby={titleId} className="flex flex-col gap-gap-m">
      <p id={titleId} className="text-label1 font-semibold text-neutral">
        프로필 사진 (선택)
      </p>
      <div className="flex items-center gap-gap-l">
        <Avatar size={72} />
        <Button variant="secondary" size="s" onClick={() => showToast(COMING_SOON_TOAST)}>
          <UploadIcon aria-hidden className="size-4" />
          이미지 업로드
        </Button>
      </div>
      <div className="flex flex-col gap-gap-xxs text-caption1 text-neutral-subtle">
        <p>나중에 마이페이지 › 계정 설정에서 넣거나 바꿀 수 있어요.</p>
        <p>JPG · PNG · 최대 10MB</p>
      </div>
    </div>
  )
}

export { ProfilePhotoField }
