'use client'

import Image from 'next/image'
import { useId, useRef } from 'react'
import { flushSync } from 'react-dom'
import CloseIcon from '@/assets/icons/close.svg'
import InfoIcon from '@/assets/icons/info.svg'
import { FieldLabel } from '@/components/ui/FieldLabel/fieldLabel'
import { FileUpload } from '@/components/ui/FileUpload/fileUpload'
import { InfoPopover } from '@/components/ui/InfoPopover/infoPopover'
import {
  POSTING_IMAGE_MAX_SIZE_BYTES,
  POSTING_IMAGE_TYPES,
} from '@/features/posting/schemas/postingInfoSchema'
import { useObjectUrl } from '@/hooks/useObjectUrl'
import { useToast } from '@/providers/toastProvider'
import type { FileRejection } from '@/utils/file'

// 공고 대표 이미지(1600 × 800)와 같은 2:1 비율
const THUMBNAIL_WIDTH_PX = 212
const THUMBNAIL_HEIGHT_PX = 106
const INFO_POPOVER_OFFSET_PX = 9
const INFO_POPOVER_ALIGN_OFFSET_PX = 1

const REJECTION_MESSAGE = {
  invalidType: 'JPG, PNG, WEBP 이미지만 업로드 가능해요',
  oversized: '10MB 이하의 이미지만 업로드 가능해요',
} satisfies Record<FileRejection, string>

type ImageFieldProps = {
  value: File | null
  // 이어서 작성할 때 서버에 저장된 이미지, 새 파일을 고르면 파일이 우선
  savedImageUrl: string | null
  onChange: (file: File | null) => void
}

function ImageField({ value, savedImageUrl, onChange }: ImageFieldProps) {
  const labelId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const previewUrl = useObjectUrl(value) ?? savedImageUrl
  const { showToast } = useToast()

  function handleRemove() {
    // 썸네일이 사라지며 잃는 포커스를 업로드 입력으로 이동
    flushSync(() => onChange(null))
    inputRef.current?.focus()
  }

  return (
    <div role="group" aria-labelledby={labelId} className="flex flex-col gap-gap-s">
      <FieldLabel
        id={labelId}
        label="대표 이미지"
        required
        info={
          <InfoPopover
            trigger={
              <button
                type="button"
                aria-label="대표 이미지 등록 안내 보기"
                className="flex size-4 cursor-pointer items-center justify-center rounded-full text-neutral-subtle outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring focus-visible:outline-solid"
              >
                <InfoIcon aria-hidden className="size-4" />
              </button>
            }
            title="대표 이미지 등록은 이렇게 해요"
            description={
              <>
                <p>최적 사이즈는 1600 × 800 px이며, 10MB 이하의 이미지만 업로드 가능합니다.</p>
                <p>PNG, JPG, WEBP 형식의 이미지를 업로드해 주세요.</p>
              </>
            }
            side="bottom"
            sideOffset={INFO_POPOVER_OFFSET_PX}
            alignOffset={INFO_POPOVER_ALIGN_OFFSET_PX}
          />
        }
      />
      {previewUrl ? (
        <div className="relative aspect-2/1 w-53 max-w-full shrink-0 overflow-hidden rounded-m">
          <Image
            src={previewUrl}
            alt="대표 이미지"
            width={THUMBNAIL_WIDTH_PX}
            height={THUMBNAIL_HEIGHT_PX}
            unoptimized
            className="size-full bg-neutral-weak-pressed object-cover"
          />
          <button
            type="button"
            aria-label="대표 이미지 삭제"
            onClick={handleRemove}
            className="absolute top-1.5 right-1.5 flex size-5.5 cursor-pointer items-center justify-center rounded-full bg-neutral-solid text-on-neutral-solid outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus-ring focus-visible:outline-solid"
          >
            <CloseIcon aria-hidden className="size-4" />
          </button>
        </div>
      ) : (
        <div data-track-target="posting_image_upload" className="contents">
          <FileUpload
            inputRef={inputRef}
            acceptedTypes={POSTING_IMAGE_TYPES}
            maxSizeBytes={POSTING_IMAGE_MAX_SIZE_BYTES}
            description="JPG, PNG, WEBP, 장당 10MB 이하"
            onFileSelect={onChange}
            onReject={(rejection) =>
              showToast({ title: REJECTION_MESSAGE[rejection], icon: 'alert' })
            }
          />
        </div>
      )}
    </div>
  )
}

export { ImageField }
