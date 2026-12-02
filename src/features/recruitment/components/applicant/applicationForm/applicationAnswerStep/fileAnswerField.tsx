'use client'

import { useId, useState, type KeyboardEvent } from 'react'
import FileTextIcon from '@/assets/icons/fileText.svg'
import LinkIcon from '@/assets/icons/link.svg'
import PlusIcon from '@/assets/icons/plus.svg'
import { AttachmentRow } from '@/components/ui/AttachmentRow/attachmentRow'
import { FileUpload } from '@/components/ui/FileUpload/fileUpload'
import type {
  FileAnswer,
  FileAnswerFile,
} from '@/features/recruitment/schemas/applicationAnswerSchema'
import { formatFileSize, type FileRejection, type FileRule } from '@/utils/file'
import { LinkAnswerRow } from './linkAnswerRow'

type FileAnswerFieldProps = {
  value: FileAnswer
  onChange: (value: FileAnswer) => void
  acceptsFile: boolean
  acceptsLink: boolean
  fileRule: FileRule
  // 업로드 가능 형식 안내 문구
  fileTypeLabel: string
  // 고른 파일 업로드 시작, 결과는 폼에서 반영. 없으면 올리지 않고 고른 파일만 표시(공고 미리보기)
  onUpload?: (fileId: string, file: File) => void
}

const UPLOAD_FAILED_MESSAGE = '업로드하지 못했어요. 삭제 후 다시 올려 주세요'

function getRejectionMessage(rejection: FileRejection, fileRule: FileRule, fileTypeLabel: string) {
  switch (rejection) {
    case 'oversized':
      return `${formatFileSize(fileRule.maxSizeBytes)}가 넘어 업로드하지 못했어요`
    case 'invalidType':
      return `${fileTypeLabel} 파일만 업로드 가능해요`
  }
}

type FileAnswerRowProps = {
  file: FileAnswerFile
  fileRule: FileRule
  fileTypeLabel: string
  onRemove: () => void
}

function FileAnswerRow({ file, fileRule, fileTypeLabel, onRemove }: FileAnswerRowProps) {
  switch (file.status) {
    case 'uploading':
      return <AttachmentRow name={file.name} status="uploading" onRemove={onRemove} />
    case 'rejected':
      return (
        <AttachmentRow
          name={file.name}
          status="error"
          errorMessage={getRejectionMessage(file.rejection, fileRule, fileTypeLabel)}
          onRemove={onRemove}
        />
      )
    case 'uploadFailed':
      return (
        <AttachmentRow
          name={file.name}
          status="error"
          errorMessage={UPLOAD_FAILED_MESSAGE}
          onRemove={onRemove}
        />
      )
    case 'selected':
    case 'uploaded':
      return (
        <AttachmentRow
          name={file.name}
          status="default"
          meta={file.size === null ? undefined : formatFileSize(file.size)}
          onRemove={onRemove}
        />
      )
  }
}

function FileAnswerField({
  value,
  onChange,
  acceptsFile,
  acceptsLink,
  fileRule,
  fileTypeLabel,
  onUpload,
}: FileAnswerFieldProps) {
  const linkInputId = useId()
  const [linkDraft, setLinkDraft] = useState('')

  function updateValue(update: (current: FileAnswer) => FileAnswer) {
    onChange(update(value))
  }

  // 먼저 고른 파일이 위에 오도록 끝에 추가, 규칙에 맞지 않는 파일도 오류 줄로 남김
  function addFile(file: FileAnswerFile) {
    updateValue((current) => ({ ...current, files: [...current.files, file] }))
  }

  // 고를 때 한 번만 올려 저장·제출 때 다시 올리지 않음
  function handleFileSelect(file: File) {
    const selected = { id: crypto.randomUUID(), name: file.name, size: file.size }

    if (!onUpload) {
      addFile({ ...selected, status: 'selected' })
      return
    }
    addFile({ ...selected, status: 'uploading' })
    onUpload(selected.id, file)
  }

  function handleFileReject(rejection: FileRejection, file: File) {
    addFile({
      id: crypto.randomUUID(),
      name: file.name,
      size: file.size,
      status: 'rejected',
      rejection,
    })
  }

  function handleFileRemove(id: string) {
    updateValue((current) => ({
      ...current,
      files: current.files.filter((item) => item.id !== id),
    }))
  }

  function handleLinkAdd() {
    const url = linkDraft.trim()

    if (!url) {
      return
    }
    updateValue((current) => ({
      ...current,
      links: [...current.links, { id: crypto.randomUUID(), url }],
    }))
    setLinkDraft('')
  }

  function handleLinkChange(id: string, url: string) {
    updateValue((current) => ({
      ...current,
      links: current.links.map((link) => (link.id === id ? { ...link, url } : link)),
    }))
  }

  function handleLinkRemove(id: string) {
    updateValue((current) => ({
      ...current,
      links: current.links.filter((item) => item.id !== id),
    }))
  }

  // 적어 두고 [링크 추가]를 누르지 않은 링크 누락 방지, 다른 탭으로 복사하러 갈 때는 추가하지 않음
  function handleLinkBlur() {
    if (!document.hasFocus()) {
      return
    }
    handleLinkAdd()
  }

  function handleLinkKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // 한글 조합 중 Enter는 조합 확정이라 추가하지 않음
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) {
      return
    }
    event.preventDefault()
    handleLinkAdd()
  }

  return (
    <>
      {acceptsFile && (
        <div className="flex flex-col gap-gap-s">
          <div className="flex items-center justify-between gap-gap-s">
            <p className="flex items-center gap-gap-xs text-label1 font-semibold text-neutral">
              <FileTextIcon aria-hidden className="size-4 shrink-0" />
              파일
            </p>
            <p className="text-caption1 font-medium text-neutral-subtle">
              {fileTypeLabel} 업로드 가능
            </p>
          </div>
          <FileUpload
            {...fileRule}
            description={`파일당 ${formatFileSize(fileRule.maxSizeBytes)} 이하`}
            onFileSelect={handleFileSelect}
            onReject={handleFileReject}
          />
          {value.files.map((file) => (
            <FileAnswerRow
              key={file.id}
              file={file}
              fileRule={fileRule}
              fileTypeLabel={fileTypeLabel}
              onRemove={() => handleFileRemove(file.id)}
            />
          ))}
        </div>
      )}
      {acceptsLink && (
        <div className="flex flex-col gap-gap-s">
          <label
            htmlFor={linkInputId}
            className="flex w-fit items-center gap-gap-xs text-label1 font-semibold text-neutral"
          >
            <LinkIcon aria-hidden className="size-4 shrink-0" />
            URL
          </label>
          {value.links.map(({ id, url }) => (
            <LinkAnswerRow
              key={id}
              url={url}
              onChange={(nextUrl) => handleLinkChange(id, nextUrl)}
              onRemove={() => handleLinkRemove(id)}
            />
          ))}
          <div className="flex flex-col items-start gap-gap-m">
            <div className="flex h-12 w-full items-center gap-gap-s rounded-m border border-neutral-muted bg-layer-default px-padding-m transition-colors focus-within:border-neutral-solid motion-reduce:transition-none">
              <LinkIcon aria-hidden className="size-5 shrink-0 text-neutral-subtle" />
              <input
                id={linkInputId}
                // type="url"은 폼 제출 시 브라우저 검증 창이 떠서 text + inputMode 사용
                type="text"
                inputMode="url"
                value={linkDraft}
                onChange={(event) => setLinkDraft(event.target.value)}
                onKeyDown={handleLinkKeyDown}
                onBlur={handleLinkBlur}
                placeholder="https:// 링크를 붙여 넣어 주세요"
                className="min-w-0 flex-1 bg-transparent text-body2 font-normal text-neutral outline-none placeholder:text-placeholder"
              />
            </div>
            <button
              type="button"
              onClick={handleLinkAdd}
              className="flex cursor-pointer items-center gap-1.5 rounded-xs text-label1 font-semibold text-neutral outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring focus-visible:outline-solid"
            >
              <PlusIcon aria-hidden className="size-4 shrink-0" />
              링크 추가
            </button>
          </div>
        </div>
      )}
    </>
  )
}

export { FileAnswerField }
