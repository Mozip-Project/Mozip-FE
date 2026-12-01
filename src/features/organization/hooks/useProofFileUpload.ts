import { useEffect, useRef } from 'react'
import type {
  OrganizationProofFile,
  OrganizationRegisterValues,
} from '@/features/organization/types'
import { uploadFile } from '@/lib/fileUpload'
import type { FileRejection } from '@/utils/file'
import type { UseFormGetValues, UseFormSetValue } from 'react-hook-form'

type UseProofFileUploadOptions = {
  getValues: UseFormGetValues<OrganizationRegisterValues>
  setValue: UseFormSetValue<OrganizationRegisterValues>
}

// 증빙 파일은 고르는 즉시 올리고, 끝날 때까지 심사 요청을 막음(Figma 5485:117649)
// 단계를 오가도 업로드가 이어지도록 등록 폼에서 한 번만 사용
function useProofFileUpload({ getValues, setValue }: UseProofFileUploadOptions) {
  const abortControllerRef = useRef<AbortController | null>(null)

  function setProofFile(proofFile: OrganizationProofFile | null) {
    setValue('proofFile', proofFile, { shouldDirty: true })
  }

  // 그 사이 다른 파일로 바꾸거나 지웠으면 늦게 온 결과를 버림
  function updateIfCurrent(id: string, proofFile: OrganizationProofFile) {
    if (getValues('proofFile')?.id === id) {
      setProofFile(proofFile)
    }
  }

  function cancelUpload() {
    abortControllerRef.current?.abort()
    abortControllerRef.current = null
  }

  function selectFile(file: File) {
    cancelUpload()
    const id = crypto.randomUUID()
    const abortController = new AbortController()
    abortControllerRef.current = abortController
    setProofFile({ id, file, status: 'uploading', progressPercent: 0 })

    uploadFile(file, 'ORGANIZATION_PROOF', {
      signal: abortController.signal,
      onProgress: (progressPercent) =>
        updateIfCurrent(id, { id, file, status: 'uploading', progressPercent }),
    }).then(
      ({ fileUrl }) => updateIfCurrent(id, { id, file, status: 'uploaded', fileUrl }),
      () => {
        if (!abortController.signal.aborted) {
          updateIfCurrent(id, { id, file, status: 'failed' })
        }
      },
    )
  }

  function rejectFile(file: File, rejection: FileRejection) {
    cancelUpload()
    setProofFile({ id: crypto.randomUUID(), file, status: 'rejected', rejection })
  }

  function removeFile() {
    cancelUpload()
    setProofFile(null)
  }

  // 등록 화면을 떠나면 올리던 파일 취소
  useEffect(() => () => abortControllerRef.current?.abort(), [])

  return { selectFile, rejectFile, removeFile }
}

export { useProofFileUpload }
