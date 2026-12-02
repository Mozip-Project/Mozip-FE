import {
  useCreateOrganizationMutation,
  useRegisterOrganizationSchoolQuery,
  useResubmitOrganizationMutation,
} from '@/features/organization/api/queries'
import type {
  OrganizationEmailError,
  OrganizationRegisterValues,
} from '@/features/organization/types'
import {
  getOrganizationEmailError,
  getProofFileKey,
  toCreateOrganizationInput,
  toResubmitOrganizationInput,
} from '@/features/organization/utils/organizationRegister'
import { ApiError } from '@/lib/apiError'
import { ERROR_TOAST, useToast } from '@/providers/toastProvider'

type UseOrganizationRegisterSubmitOptions = {
  // 반려 단체를 고쳐 다시 신청하면 그 단체 ID, 새 단체면 null
  rejectedOrganizationId: string | null
  onSubmitted: () => void
  // 인증 시간이 지났거나 다른 단체가 먼저 쓴 메일이라 다시 인증해야 함
  onEmailRejected: (error: OrganizationEmailError) => void
  // 중복 확인 뒤 다른 단체가 먼저 같은 이름으로 등록함
  onNameRejected: (name: string) => void
}

function isOrganizationConflict(error: Error, reason: string) {
  return error instanceof ApiError && error.code === 'ORG_409' && error.reason === reason
}

// 증빙 파일은 고를 때 이미 올려 두어 올린 주소만 함께 보냄
function useOrganizationRegisterSubmit({
  rejectedOrganizationId,
  onSubmitted,
  onEmailRejected,
  onNameRejected,
}: UseOrganizationRegisterSubmitOptions) {
  const { data: school } = useRegisterOrganizationSchoolQuery()
  const createMutation = useCreateOrganizationMutation()
  const resubmitMutation = useResubmitOrganizationMutation()
  const { showToast } = useToast()

  // TODO: COMMON_400 reason별 안내 문구 디자인 확인 필요
  function handleSubmitError(error: Error, name: string) {
    const emailError = getOrganizationEmailError(error)
    if (emailError) {
      onEmailRejected(emailError)
      return
    }
    if (isOrganizationConflict(error, 'NAME_DUPLICATED')) {
      onNameRejected(name)
      return
    }
    // 다른 창에서 이미 다시 신청했으면 심사 대기 화면이 지금 상태를 보여 줌
    if (isOrganizationConflict(error, 'NOT_REJECTED')) {
      onSubmitted()
      return
    }
    showToast(ERROR_TOAST.temporary)
  }

  function submitOrganization(values: OrganizationRegisterValues) {
    const source = {
      values,
      schoolId: school?.id ?? null,
      proofFileKey: getProofFileKey(values.proofFile),
    }

    if (rejectedOrganizationId) {
      const input = toResubmitOrganizationInput(source)
      if (!input) {
        showToast(ERROR_TOAST.temporary)
        return
      }
      resubmitMutation.mutate(
        { id: rejectedOrganizationId, input },
        { onSuccess: onSubmitted, onError: (error) => handleSubmitError(error, input.name) },
      )
      return
    }

    const input = toCreateOrganizationInput(source)
    if (!input) {
      showToast(ERROR_TOAST.temporary)
      return
    }
    createMutation.mutate(input, {
      onSuccess: onSubmitted,
      onError: (error) => handleSubmitError(error, input.name),
    })
  }

  return {
    submitOrganization,
    // 성공 뒤 이동 전까지 다시 요청하면 단체가 하나 더 생겨 계속 잠금
    isSubmitting:
      createMutation.isPending ||
      createMutation.isSuccess ||
      resubmitMutation.isPending ||
      resubmitMutation.isSuccess,
  }
}

export { useOrganizationRegisterSubmit }
