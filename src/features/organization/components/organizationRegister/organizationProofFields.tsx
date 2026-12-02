'use client'

import { useController, useWatch, type Control } from 'react-hook-form'
import { AttachmentRow } from '@/components/ui/AttachmentRow/attachmentRow'
import { FieldLabel } from '@/components/ui/FieldLabel/fieldLabel'
import { FileUpload } from '@/components/ui/FileUpload/fileUpload'
import { TextField } from '@/components/ui/TextField/textField'
import type {
  OrganizationProofFile,
  OrganizationRegisterValues,
} from '@/features/organization/types'
import { isValidLinkInput } from '@/features/organization/utils/organizationLink'
import { formatFileSize, type FileRejection, type FileRule } from '@/utils/file'

const PROOF_FILE_RULE = {
  acceptedTypes: ['application/pdf', 'image/jpeg', 'image/png'],
  maxSizeBytes: 10 * 1024 * 1024,
} satisfies FileRule
const PROOF_FILE_TYPE_LABEL = 'PDF, JPG, PNG'
const INVALID_LINK_MESSAGE = '올바른 링크를 입력해 주세요'
// TODO: 네트워크 등으로 올리지 못한 경우 문구 디자인 확인 필요
const UPLOAD_FAILED_MESSAGE = '파일을 올리지 못했어요'

function getRejectionMessage(rejection: FileRejection) {
  switch (rejection) {
    case 'oversized':
      return `${formatFileSize(PROOF_FILE_RULE.maxSizeBytes)}가 넘어 업로드하지 못했어요`
    case 'invalidType':
      return `${PROOF_FILE_TYPE_LABEL} 파일만 업로드 가능해요`
  }
}

type ProofFileRowProps = {
  proofFile: OrganizationProofFile
  onRemove: () => void
}

function ProofFileRow({ proofFile, onRemove }: ProofFileRowProps) {
  // 이전에 올린 파일은 크기를 몰라 이름만 보여 줌
  if (proofFile.status === 'saved') {
    return <AttachmentRow name={proofFile.name} status="default" onRemove={onRemove} />
  }
  const name = proofFile.file.name
  switch (proofFile.status) {
    case 'uploading':
      return (
        <AttachmentRow
          name={name}
          status="uploading"
          progressPercent={proofFile.progressPercent}
          onRemove={onRemove}
        />
      )
    case 'uploaded':
      return (
        <AttachmentRow
          name={name}
          status="default"
          meta={formatFileSize(proofFile.file.size)}
          onRemove={onRemove}
        />
      )
    case 'rejected':
      return (
        <AttachmentRow
          name={name}
          status="error"
          errorMessage={getRejectionMessage(proofFile.rejection)}
          onRemove={onRemove}
        />
      )
    case 'failed':
      return (
        <AttachmentRow
          name={name}
          status="error"
          errorMessage={UPLOAD_FAILED_MESSAGE}
          onRemove={onRemove}
        />
      )
  }
}

type OrganizationProofFieldsProps = {
  control: Control<OrganizationRegisterValues>
  onFileSelect: (file: File) => void
  onFileReject: (file: File, rejection: FileRejection) => void
  onFileRemove: () => void
}

// 링크 또는 파일 중 하나 이상, 파일은 서버 필드가 하나라 새로 고르면 바꿔 넣음
function OrganizationProofFields({
  control,
  onFileSelect,
  onFileReject,
  onFileRemove,
}: OrganizationProofFieldsProps) {
  const { field: linkField } = useController({ control, name: 'proofLink' })
  const proofFile = useWatch({ control, name: 'proofFile' })
  const isLinkInvalid = linkField.value.trim() !== '' && !isValidLinkInput(linkField.value)

  return (
    <div
      role="group"
      aria-labelledby="organization-proof-label"
      className="flex flex-col gap-gap-l rounded-l border border-neutral-subtle p-padding-l"
    >
      <FieldLabel id="organization-proof-label" label="단체 확인 자료 (둘 중 하나 이상)" required />
      <TextField
        {...linkField}
        label="공식 SNS · 웹사이트 링크"
        type="text"
        inputMode="url"
        placeholder="instagram.com/uxux_official"
        aria-invalid={isLinkInvalid}
        helper={isLinkInvalid ? INVALID_LINK_MESSAGE : undefined}
      />
      <div aria-hidden className="flex items-center gap-gap-m">
        <span className="flex-1 border-t border-neutral-subtle" />
        <span className="text-caption1 font-normal text-neutral-subtle">또는</span>
        <span className="flex-1 border-t border-neutral-subtle" />
      </div>
      <div className="flex flex-col gap-gap-s">
        <p className="text-label1 font-semibold text-neutral">활동 증빙 파일</p>
        <FileUpload
          {...PROOF_FILE_RULE}
          description={`${PROOF_FILE_TYPE_LABEL} · 파일당 ${formatFileSize(PROOF_FILE_RULE.maxSizeBytes)} 이하`}
          onFileSelect={onFileSelect}
          onReject={(rejection, file) => onFileReject(file, rejection)}
        />
        {proofFile && <ProofFileRow proofFile={proofFile} onRemove={onFileRemove} />}
      </div>
    </div>
  )
}

export { OrganizationProofFields }
