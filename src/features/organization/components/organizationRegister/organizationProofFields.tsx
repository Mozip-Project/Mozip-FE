'use client'

import { useController, type Control } from 'react-hook-form'
import { AttachmentRow } from '@/components/ui/AttachmentRow/attachmentRow'
import { FieldLabel } from '@/components/ui/FieldLabel/fieldLabel'
import { FileUpload } from '@/components/ui/FileUpload/fileUpload'
import { TextField } from '@/components/ui/TextField/textField'
import type { OrganizationRegisterValues } from '@/features/organization/types'
import { isValidLinkInput } from '@/features/organization/utils/organizationLink'
import { formatFileSize, type FileRejection, type FileRule } from '@/utils/file'

const PROOF_FILE_RULE = {
  acceptedTypes: ['application/pdf', 'image/jpeg', 'image/png'],
  maxSizeBytes: 10 * 1024 * 1024,
} satisfies FileRule
const PROOF_FILE_TYPE_LABEL = 'PDF, JPG, PNG'
const INVALID_LINK_MESSAGE = '올바른 링크를 입력해 주세요'

function getRejectionMessage(rejection: FileRejection) {
  switch (rejection) {
    case 'oversized':
      return `${formatFileSize(PROOF_FILE_RULE.maxSizeBytes)}가 넘어 업로드하지 못했어요`
    case 'invalidType':
      return `${PROOF_FILE_TYPE_LABEL} 파일만 업로드 가능해요`
  }
}

type OrganizationProofFieldsProps = {
  control: Control<OrganizationRegisterValues>
}

// 링크 또는 파일 중 하나 이상, 파일은 서버 필드가 하나라 한 개만 받음
function OrganizationProofFields({ control }: OrganizationProofFieldsProps) {
  const { field: linkField } = useController({ control, name: 'proofLink' })
  const { field: fileField } = useController({ control, name: 'proofFile' })
  const proofFile = fileField.value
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
        <span className="h-px flex-1 bg-neutral-subtle" />
        <span className="text-caption1 font-normal text-neutral-subtle">또는</span>
        <span className="h-px flex-1 bg-neutral-subtle" />
      </div>
      <div className="flex flex-col gap-gap-s">
        <p className="text-label1 font-semibold text-neutral">활동 증빙 파일</p>
        {proofFile === null && (
          <FileUpload
            {...PROOF_FILE_RULE}
            description={`${PROOF_FILE_TYPE_LABEL} · 파일당 ${formatFileSize(PROOF_FILE_RULE.maxSizeBytes)} 이하`}
            onFileSelect={(file) => fileField.onChange({ file, rejection: null })}
            onReject={(rejection, file) => fileField.onChange({ file, rejection })}
          />
        )}
        {proofFile?.rejection && (
          <AttachmentRow
            name={proofFile.file.name}
            status="error"
            errorMessage={getRejectionMessage(proofFile.rejection)}
            onRemove={() => fileField.onChange(null)}
          />
        )}
        {proofFile && !proofFile.rejection && (
          <AttachmentRow
            name={proofFile.file.name}
            status="default"
            meta={formatFileSize(proofFile.file.size)}
            onRemove={() => fileField.onChange(null)}
          />
        )}
      </div>
    </div>
  )
}

export { OrganizationProofFields }
