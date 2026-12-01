import { useUploadApplicationAttachmentMutation } from '@/features/recruitment/api/applicant/queries'
import type {
  ApplicationAnswerValues,
  FileAnswerFile,
} from '@/features/recruitment/schemas/applicationAnswerSchema'
import { replaceAnswerFile } from '@/features/recruitment/utils/applicationAnswer'
import type { UseFormReturn } from 'react-hook-form'

// 단계를 오가면 파일 칸이 다시 그려져, 업로드 결과는 칸 대신 폼의 지금 값에 반영
function useApplicationAttachmentUpload({
  getValues,
  setValue,
  getFieldState,
}: UseFormReturn<ApplicationAnswerValues>) {
  const { mutateAsync: upload } = useUploadApplicationAttachmentMutation()

  function updateFile(questionId: string, file: FileAnswerFile) {
    const name = `files.${questionId}` as const
    const next = replaceAnswerFile(getValues(name), file)

    if (next) {
      setValue(name, next, { shouldDirty: true, shouldValidate: getFieldState(name).isTouched })
    }
  }

  async function uploadAndUpdate(questionId: string, fileId: string, file: File) {
    const selected = { id: fileId, name: file.name, size: file.size }

    try {
      updateFile(questionId, { ...selected, status: 'uploaded', fileKey: await upload(file) })
    } catch {
      updateFile(questionId, { ...selected, status: 'uploadFailed' })
    }
  }

  // 업로드 결과는 폼에 반영하므로 호출한 쪽은 기다리지 않음
  function uploadAttachment(questionId: string, fileId: string, file: File) {
    void uploadAndUpdate(questionId, fileId, file)
  }

  return uploadAttachment
}

export { useApplicationAttachmentUpload }
