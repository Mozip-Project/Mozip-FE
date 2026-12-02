import {
  useCreateOrganizationMutation,
  useRegisterOrganizationSchoolQuery,
} from '@/features/organization/api/queries'
import type {
  OrganizationEmailError,
  OrganizationRegisterValues,
} from '@/features/organization/types'
import {
  getOrganizationEmailError,
  toCreateOrganizationInput,
} from '@/features/organization/utils/organizationRegister'
import { ApiError } from '@/lib/apiError'
import { ERROR_TOAST, useToast } from '@/providers/toastProvider'

type UseOrganizationRegisterSubmitOptions = {
  onSubmitted: () => void
  // 인증 시간이 지났거나 다른 단체가 먼저 쓴 메일이라 다시 인증해야 함
  onEmailRejected: (error: OrganizationEmailError) => void
  // 중복 확인 뒤 다른 단체가 먼저 같은 이름으로 등록함
  onNameRejected: (name: string) => void
}

// 증빙 파일은 고를 때 이미 올려 두어 올린 주소만 함께 보냄
function useOrganizationRegisterSubmit({
  onSubmitted,
  onEmailRejected,
  onNameRejected,
}: UseOrganizationRegisterSubmitOptions) {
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
      onError: (error) => {
        const emailError = getOrganizationEmailError(error)
        if (emailError) {
          onEmailRejected(emailError)
          return
        }
        if (
          error instanceof ApiError &&
          error.code === 'ORG_409' &&
          error.reason === 'NAME_DUPLICATED'
        ) {
          onNameRejected(input.name)
          return
        }
        showToast(ERROR_TOAST.temporary)
      },
    })
  }

  return {
    submitOrganization,
    // 성공 뒤 이동 전까지 다시 요청하면 단체가 하나 더 생겨 계속 잠금
    isSubmitting: createMutation.isPending || createMutation.isSuccess,
  }
}

export { useOrganizationRegisterSubmit }
