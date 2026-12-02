'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useId, type ReactNode } from 'react'
import CameraIcon from '@/assets/icons/camera.svg'
import ChevronRightIcon from '@/assets/icons/chevronRight.svg'
import { Button } from '@/components/ui/Button/button'
import { InlineNotice } from '@/components/ui/InlineNotice/inlineNotice'
import { useImageFilePicker, type ImageFileRule } from '@/hooks/useImageFilePicker'
import { useObjectUrl } from '@/hooks/useObjectUrl'

const PHOTO_SIZE_PX = 72

// 서버 PROFILE_IMAGE는 12-03 기준 5MB라 10MB로 올리기를 백엔드에 요청함
const PROFILE_PHOTO_FILE_RULE = {
  acceptedTypes: ['image/png', 'image/jpeg'],
  invalidTypeMessage: 'PNG, JPG 이미지만 업로드 가능해요',
  maxSizeBytes: 10 * 1024 * 1024,
  oversizedMessage: '10MB 이하의 이미지만 업로드 가능해요',
} satisfies ImageFileRule

type ProfileCardProps = {
  name: string
  // 새로 고른 사진(photo)이 있으면 그쪽을 표시
  savedPhotoUrl: string | null
  photo: File | null
  onPhotoChange: (file: File) => void
  maskedPhone: string
  university: string
  // 없으면 이메일 줄 숨김
  email: string | null
  isPhotoRequired?: boolean
  isPhotoUploading?: boolean
  // 학과·학년 입력 줄
  children: ReactNode
}

function ProfileCard({
  name,
  savedPhotoUrl,
  photo,
  onPhotoChange,
  maskedPhone,
  university,
  email,
  isPhotoRequired = false,
  isPhotoUploading = false,
  children,
}: ProfileCardProps) {
  const photoInputId = useId()
  const photoPicker = useImageFilePicker(onPhotoChange, PROFILE_PHOTO_FILE_RULE)
  const previewUrl = useObjectUrl(photo)
  const photoSrc = previewUrl ?? savedPhotoUrl
  const isPhotoMissing = isPhotoRequired && !photoSrc
  // 오류 문구와 사진 필수 문구는 한 번에 하나만 표시
  const photoNoticeId = `${photoInputId}-notice`
  const hasPhotoNotice = photoPicker.errorMessage !== null || isPhotoMissing

  return (
    <div className="flex flex-col gap-gap-xl rounded-xl border border-neutral-subtle bg-layer-default p-padding-xl">
      <div className="flex flex-col gap-gap-xs">
        <div className="flex items-center justify-between gap-gap-m">
          <div className="flex min-w-0 items-center gap-gap-l">
            {/* 사진, 카메라 아이콘 클릭도 같은 파일 선택 열기 */}
            <label htmlFor={photoInputId} className="relative flex shrink-0 cursor-pointer">
              {photoSrc ? (
                <Image
                  src={photoSrc}
                  alt=""
                  width={PHOTO_SIZE_PX}
                  height={PHOTO_SIZE_PX}
                  unoptimized
                  className="size-18 rounded-full bg-neutral-weak-pressed object-cover"
                />
              ) : (
                <span className="size-18 rounded-full checkerboard" />
              )}
              <span
                aria-hidden
                className="absolute -right-1 bottom-0 flex size-6 items-center justify-center rounded-full border border-neutral-subtle bg-layer-default text-neutral-subtle"
              >
                <CameraIcon className="size-3.5" />
              </span>
            </label>
            <p className="min-w-0 truncate text-headline2 font-semibold text-neutral">{name}</p>
          </div>
          <Button
            asChild
            variant="secondary"
            size="s"
            className="has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus-ring has-focus-visible:outline-solid"
          >
            <label>
              사진 변경
              <input
                id={photoInputId}
                {...photoPicker.inputProps}
                aria-describedby={hasPhotoNotice ? photoNoticeId : undefined}
                className="sr-only"
              />
            </label>
          </Button>
        </div>
        {photoPicker.errorMessage && (
          <p id={photoNoticeId} role="alert" className="text-label1 font-normal text-critical">
            {photoPicker.errorMessage}
          </p>
        )}
        {!photoPicker.errorMessage && isPhotoMissing && (
          <p id={photoNoticeId} className="text-label1 font-normal text-critical">
            해당 공고는 사진을 올려야 지원서를 작성할 수 있어요
          </p>
        )}
        {/* TODO: 업로드 중 문구 디자이너 확인, 읽어 주도록 상태 영역은 항상 둠 */}
        <p
          role="status"
          className={isPhotoUploading ? 'text-label1 font-normal text-neutral-subtle' : 'sr-only'}
        >
          {isPhotoUploading && '사진을 올리는 중이에요'}
        </p>
      </div>
      <hr className="border-neutral-subtle" />
      <dl className="flex flex-col gap-gap-l">
        <div className="grid grid-cols-[120px_minmax(0,1fr)] items-center gap-x-gap-l gap-y-gap-s">
          <dt className="text-label1 font-normal text-neutral-muted">휴대폰 번호</dt>
          <dd className="text-body2 font-medium break-words text-neutral">{maskedPhone}</dd>
          <dd className="col-span-2">
            <InlineNotice
              tone="neutral"
              icon={null}
              title="번호가 바뀌었나요?"
              action={
                <Link
                  href="/mypage"
                  className="flex shrink-0 items-center gap-gap-xs rounded-s text-label1 font-semibold whitespace-nowrap text-neutral-muted outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring focus-visible:outline-solid"
                >
                  마이페이지로 이동
                  <ChevronRightIcon aria-hidden className="size-4 text-neutral" />
                </Link>
              }
            >
              휴대폰 번호는 마이페이지에서 인증 후 바꿀 수 있어요
            </InlineNotice>
          </dd>
        </div>
        <div className="grid grid-cols-[120px_minmax(0,1fr)] items-center gap-x-gap-l">
          <dt className="text-label1 font-normal text-neutral-muted">인증 학교</dt>
          <dd className="text-body2 font-medium break-words text-neutral">{university}</dd>
        </div>
        {email && (
          <div className="grid grid-cols-[120px_minmax(0,1fr)] items-center gap-x-gap-l">
            <dt className="text-label1 font-normal text-neutral-muted">인증 이메일</dt>
            <dd className="text-body2 font-medium break-words text-neutral">{email}</dd>
          </div>
        )}
      </dl>
      <hr className="border-neutral-subtle" />
      {children}
    </div>
  )
}

export { ProfileCard }
export type { ProfileCardProps }
