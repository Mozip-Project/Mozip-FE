import { useState } from 'react'
import {
  useCreateOrganizationMutation,
  useRegisterOrganizationSchoolQuery,
} from '@/features/organization/api/organizer/queries'
import type { OrganizationRegisterValues } from '@/features/organization/types'
import { toCreateOrganizationInput } from '@/features/organization/utils/organizationRegister'
import { FileUploadError, uploadFile } from '@/lib/fileUpload'
import { ERROR_TOAST, useToast, type ToastMessage } from '@/providers/toastProvider'

const UPLOAD_FAILED_TOAST = {
  title: '파일을 올리지 못했어요',
  description: '잠시 후 다시 시도해 주세요',
  icon: 'error',
} satisfies ToastMessage

type UseOrganizationRegisterSubmitOptions = {
  onSubmitted: () => void
}

// 증빙 파일을 먼저 올린 뒤 단체 생성 요청
function useOrganizationRegisterSubmit({ onSubmitted }: UseOrganizationRegisterSubmitOptions) {
  const { data: school } = useRegisterOrganizationSchoolQuery()
  const createMutation = useCreateOrganizationMutation()
  const { showToast } = useToast()
  const [isUploading, setIsUploading] = useState(false)

  async function submitOrganization(values: OrganizationRegisterValues) {
    const { proofFile } = values
    let proofFileUrl: string | null = null

    try {
      if (proofFile && proofFile.rejection === null) {
        setIsUploading(true)
        proofFileUrl = (await uploadFile(proofFile.file, 'ORGANIZATION_PROOF')).fileUrl
      }
    } catch (error) {
      showToast(error instanceof FileUploadError ? UPLOAD_FAILED_TOAST : ERROR_TOAST.temporary)
      return
    } finally {
      setIsUploading(false)
    }

    const input = toCreateOrganizationInput({
      values,
      schoolId: school?.id ?? null,
      proofFileUrl,
    })
    if (!input) {
      showToast(ERROR_TOAST.temporary)
      return
    }
    // TODO: COMMON_400 reason별 안내 문구 디자인 확인 필요
    createMutation.mutate(input, {
      onSuccess: onSubmitted,
      onError: () => showToast(ERROR_TOAST.temporary),
    })
  }

  return {
    submitOrganization,
    isSubmitting: isUploading || createMutation.isPending,
  }
}

export { useOrganizationRegisterSubmit }
