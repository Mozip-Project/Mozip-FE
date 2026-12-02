import { useEffect, useRef } from 'react'
import {
  useUpdateOrganizationLogoMutation,
  useUpdateOrganizationMutation,
} from '@/features/organization/api/queries'
import type { OrganizationProfileValues } from '@/features/organization/schemas/organizationProfileSchema'
import {
  getSaveErrorMessage,
  toOrganizationProfileValues,
  toProfileFieldErrors,
  toUpdateOrganizationInput,
  type ProfileFieldPath,
} from '@/features/organization/utils/organizationProfile'
import type { OrganizationProfileFieldsFragment } from '@/gql/graphql'
import { ApiError } from '@/lib/apiError'
import { FileUploadError } from '@/lib/fileUpload'
import { useToast } from '@/providers/toastProvider'
import type { UseFormReturn } from 'react-hook-form'

// 오류 문구 자리가 있는 입력, 나머지 서버 오류는 토스트로 안내
const INLINE_ERROR_PATHS: readonly ProfileFieldPath[] = ['introduction']
const DEFAULT_ERROR_DESCRIPTION = '잠시 후 다시 시도해 주세요'

type UseOrganizationProfileSaveOptions = {
  form: UseFormReturn<OrganizationProfileValues>
  organization: OrganizationProfileFieldsFragment
  // 저장을 마친 뒤 화면별 안내·이동, 끝날 때까지 입력 잠금 유지
  onSaved: () => void | Promise<void>
}

// 업로드 실패는 원인에 서버 안내가 있음
function getLogoErrorDescription(error: unknown) {
  const serverError = error instanceof FileUploadError ? error.cause : error
  return serverError instanceof ApiError ? serverError.message : DEFAULT_ERROR_DESCRIPTION
}

// 로고 → 나머지 정보 순서로 저장하고, 단계별 실패를 칸 또는 토스트로 안내
function useOrganizationProfileSave({
  form,
  organization,
  onSaved,
}: UseOrganizationProfileSaveOptions) {
  const { showToast } = useToast()
  const updateLogo = useUpdateOrganizationLogoMutation(organization.id)
  const updateOrganization = useUpdateOrganizationMutation(organization.id)
  const {
    reset,
    setError,
    setFocus,
    formState: { isSubmitting },
  } = form
  // 저장 중에는 입력이 잠겨 포커스할 수 없어, 잠금이 풀린 뒤 옮길 첫 오류 칸
  const pathToFocusRef = useRef<ProfileFieldPath | null>(null)
  // 로고만 저장되고 나머지가 실패했을 때 다시 저장하면서 같은 파일을 또 올리지 않도록 기억
  const savedLogoRef = useRef<File | null>(null)

  useEffect(() => {
    const pathToFocus = pathToFocusRef.current
    if (isSubmitting || !pathToFocus) {
      return
    }
    pathToFocusRef.current = null
    setFocus(pathToFocus)
  }, [isSubmitting, setFocus])

  function showProfileSaveError(error: unknown, isLogoSaved: boolean) {
    const fieldErrors = error instanceof ApiError ? toProfileFieldErrors(error.fieldErrors) : []
    // 입력 칸과 연결되지 않는 서버 오류(권한 등)는 서버 안내 사용
    const fallbackDescription =
      error instanceof ApiError ? getSaveErrorMessage(error) : DEFAULT_ERROR_DESCRIPTION
    const inlineErrors = fieldErrors.filter(({ path }) => INLINE_ERROR_PATHS.includes(path))
    const otherError = fieldErrors.find(({ path }) => !INLINE_ERROR_PATHS.includes(path))

    inlineErrors.forEach(({ path, message }) => {
      setError(path, { type: 'server', message })
    })
    pathToFocusRef.current = inlineErrors[0]?.path ?? null

    // 로고는 이미 바뀌어 칸 오류가 있어도 항상 알림
    if (isLogoSaved) {
      showToast({
        title: '로고만 바꾸고 나머지는 저장하지 못했어요',
        description: otherError?.message ?? inlineErrors[0]?.message ?? fallbackDescription,
        icon: 'error',
      })
      return
    }
    if (inlineErrors.length > 0 && !otherError) {
      return
    }
    showToast({
      title: '단체 프로필을 저장하지 못했어요',
      description: otherError?.message ?? fallbackDescription,
      icon: 'error',
    })
  }

  // 로고 업로드가 가장 흔한 실패라 먼저 저장해 실패 시 아무것도 저장하지 않음
  async function save(values: OrganizationProfileValues) {
    if (values.logo && values.logo !== savedLogoRef.current) {
      try {
        await updateLogo.mutateAsync(values.logo)
        savedLogoRef.current = values.logo
      } catch (error) {
        showToast({
          title: '로고를 업로드하지 못했어요',
          description: getLogoErrorDescription(error),
          icon: 'error',
        })
        return
      }
    }

    try {
      const saved = await updateOrganization.mutateAsync(
        toUpdateOrganizationInput(values, organization),
      )
      // 서버가 정리한 값(https 링크 등)을 새 기준으로 삼아 다시 바꿀 때까지 저장 비활성
      reset(toOrganizationProfileValues(saved))
      savedLogoRef.current = null
    } catch (error) {
      showProfileSaveError(error, values.logo !== null)
      return
    }
    await onSaved()
  }

  return { save }
}

export { useOrganizationProfileSave }
