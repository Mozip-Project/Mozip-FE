'use client'

import Image from 'next/image'
import { useId, useRef, type ReactNode } from 'react'
import RefreshIcon from '@/assets/icons/refresh.svg'
import UploadIcon from '@/assets/icons/upload.svg'
import { Button } from '@/components/ui/Button/button'
import { useImageFilePicker, type ImageFileRule } from '@/hooks/useImageFilePicker'
import { useObjectUrl } from '@/hooks/useObjectUrl'

const PREVIEW_SIZE_PX = 72

type ImageUploadFieldProps = {
  value: File | null
  onChange: (file: File | null) => void
  // 묶음의 접근 가능한 이름, 미리보기 alt에도 사용
  label: string
  // 미리보기 옆 제목 줄, 화면마다 제목 스타일·안내 아이콘이 달라 slot으로 받음
  title: ReactNode
  // 이미 저장된 이미지, 새 파일을 고르기 전과 초기화 후 미리보기에 표시
  savedImageUrl?: string | null
  // 생략하면 PNG, JPG, 10MB
  fileRule?: ImageFileRule
  // 넘기면 저장된 이미지만 있어도 초기화를 보이고, 누르면 저장된 이미지까지 지움. 없으면 새로 고른 이미지만 되돌림
  onRemoveSaved?: () => void
}

function ImageUploadField({
  value,
  onChange,
  label,
  title,
  savedImageUrl: savedImageUrlProp = null,
  fileRule,
  onRemoveSaved,
}: ImageUploadFieldProps) {
  // 서버가 지운 이미지를 빈 문자열로 줄 수 있어 없음으로 처리
  const savedImageUrl = savedImageUrlProp || null
  const fileInputRef = useRef<HTMLInputElement>(null)
  const selectedImageUrl = useObjectUrl(value)
  const previewUrl = selectedImageUrl ?? savedImageUrl
  const previewAlt = selectedImageUrl ? `선택한 ${label}` : `현재 ${label}`
  const imagePicker = useImageFilePicker(onChange, fileRule)
  const errorId = useId()
  const inputId = useId()
  const hasError = imagePicker.errorMessage !== null
  const canReset = onRemoveSaved ? previewUrl !== null : value !== null

  function handleReset() {
    onChange(null)
    if (savedImageUrl) {
      onRemoveSaved?.()
    }
    imagePicker.clearError()
    // 초기화 버튼이 사라지며 잃는 포커스를 업로드 input으로 이동
    fileInputRef.current?.focus()
  }

  return (
    <div role="group" aria-label={label} className="flex flex-col gap-gap-xs">
      <div className="flex items-center gap-gap-l">
        {/* 미리보기를 눌러도 파일 선택이 열리도록 입력과 연결, 키보드는 업로드 버튼 하나로 이동 */}
        <label htmlFor={inputId} className="shrink-0 cursor-pointer">
          {previewUrl ? (
            <Image
              src={previewUrl}
              alt={previewAlt}
              width={PREVIEW_SIZE_PX}
              height={PREVIEW_SIZE_PX}
              unoptimized
              className="size-18 rounded-full bg-neutral-weak-pressed object-cover"
            />
          ) : (
            // 이미지 선택 전 빈 미리보기
            <div aria-hidden className="size-18 rounded-full checkerboard" />
          )}
        </label>
        <div className="flex flex-col gap-gap-s">
          {title}
          <div className="flex gap-gap-s">
            <Button
              asChild
              variant="secondary"
              size="s"
              className="has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus-ring has-focus-visible:outline-solid"
            >
              <label>
                <UploadIcon aria-hidden className="size-4" />
                이미지 업로드
                {/* label이 두 개라 미리보기 alt가 이름에 섞이지 않도록 이름 고정 */}
                <input
                  ref={fileInputRef}
                  id={inputId}
                  aria-label="이미지 업로드"
                  {...imagePicker.inputProps}
                  aria-invalid={hasError}
                  aria-describedby={hasError ? errorId : undefined}
                  className="sr-only"
                />
              </label>
            </Button>
            {canReset && (
              <Button variant="tertiary" size="s" onClick={handleReset}>
                <RefreshIcon aria-hidden className="size-4" />
                초기화
              </Button>
            )}
          </div>
        </div>
      </div>
      {hasError && (
        <p id={errorId} role="alert" className="text-label2 font-normal text-critical">
          {imagePicker.errorMessage}
        </p>
      )}
    </div>
  )
}

export { ImageUploadField }
