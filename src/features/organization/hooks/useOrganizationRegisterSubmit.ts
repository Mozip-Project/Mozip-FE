import {
  useCreateOrganizationMutation,
  useRegisterOrganizationSchoolQuery,
} from '@/features/organization/api/organizer/queries'
import type { OrganizationRegisterValues } from '@/features/organization/types'
import { toCreateOrganizationInput } from '@/features/organization/utils/organizationRegister'
import { ERROR_TOAST, useToast } from '@/providers/toastProvider'

type UseOrganizationRegisterSubmitOptions = {
  onSubmitted: () => void
}

// 증빙 파일은 고를 때 이미 올려 두어 올린 주소만 함께 보냄
function useOrganizationRegisterSubmit({ onSubmitted }: UseOrganizationRegisterSubmitOptions) {
  const { data: school } = useRegisterOrganizationSchoolQuery()
  const createMutation = useCreateOrganizationMutation()
  const { showToast } = useToast()

  function submitOrganization(values: OrganizationRegisterValues) {
    const { proofFile } = values
    const input = toCreateOrganizationInput({
      values,
      schoolId: school?.id ?? null,
      proofFileUrl: proofFile?.status === 'uploaded' ? proofFile.fileUrl : null,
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
    // 성공 뒤 이동 전까지 다시 요청하면 단체가 하나 더 생겨 계속 잠금
    isSubmitting: createMutation.isPending || createMutation.isSuccess,
  }
}

export { useOrganizationRegisterSubmit }
