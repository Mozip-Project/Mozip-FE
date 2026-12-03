import { useEffect, useRef, useState } from 'react'
import {
  useChangePasswordMutation,
  useRefreshMyAccount,
  useUpdateProfileMutation,
} from '@/features/account/api/queries'
import {
  createAccountEditValues,
  type AccountEditValues,
} from '@/features/account/schemas/accountEditSchema'
import {
  getServerErrorMessage,
  toChangePasswordInput,
  toUpdateProfileInput,
} from '@/features/account/utils/accountEdit'
import { ApiError } from '@/lib/apiError'
import { uploadFile } from '@/lib/fileUpload'
import { compressImage } from '@/lib/imageCompression'
import { useToast } from '@/providers/toastProvider'
import type { UseFormReturn, UseFormSetError } from 'react-hook-form'

const PROFILE_IMAGE_MAX_SIDE_PX = 480
const WRONG_CURRENT_PASSWORD_CODE = 'AUTH_001'
// 서버 fieldErrors의 field 중 화면에 입력 칸이 있는 것
const SERVER_FIELD_NAMES = ['name', 'currentPassword', 'newPassword'] as const

type UseAccountEditSaveOptions = {
  form: UseFormReturn<AccountEditValues>
  name: string
}

type ServerErrorField = (typeof SERVER_FIELD_NAMES)[number]

// 입력 칸이 있는 서버 오류는 칸 옆에 표시하고, 포커스할 첫 칸을 반환(없으면 null)
function applyServerFieldErrors(
  error: Error,
  setError: UseFormSetError<AccountEditValues>,
): ServerErrorField | null {
  if (!(error instanceof ApiError)) {
    return null
  }
  if (error.code === WRONG_CURRENT_PASSWORD_CODE) {
    setError('currentPassword', { type: 'server', message: error.message })
    return 'currentPassword'
  }

  const fieldErrors = error.fieldErrors.flatMap(({ field, message }) => {
    const fieldName = SERVER_FIELD_NAMES.find((name) => name === field)
    return fieldName ? [{ fieldName, message }] : []
  })
  fieldErrors.forEach(({ fieldName, message }) => {
    setError(fieldName, { type: 'server', message })
  })
  return fieldErrors[0]?.fieldName ?? null
}

// 이미지 업로드 → 비밀번호 변경 → 프로필 저장 순서로 저장하고, 단계별 실패를 칸 또는 토스트로 안내
function useAccountEditSave({ form, name }: UseAccountEditSaveOptions) {
  const { showToast } = useToast()
  const changePassword = useChangePasswordMutation()
  const updateProfile = useUpdateProfileMutation()
  const refreshMyAccount = useRefreshMyAccount()
  // 인증을 마친 새 번호(화면 형식), 서버 번호는 인증 때 이미 바뀜
  const [verifiedPhone, setVerifiedPhone] = useState<string | null>(null)
  const {
    reset,
    resetField,
    setError,
    setFocus,
    formState: { isSubmitting },
  } = form
  // 저장 중에는 입력이 잠겨 포커스할 수 없어, 잠금이 풀린 뒤 옮길 첫 오류 칸
  const fieldToFocusRef = useRef<ServerErrorField | null>(null)

  useEffect(() => {
    const fieldToFocus = fieldToFocusRef.current
    if (isSubmitting || !fieldToFocus) {
      return
    }
    fieldToFocusRef.current = null
    setFocus(fieldToFocus)
  }, [isSubmitting, setFocus])

  // 오류를 칸에 표시했으면 잠금 해제 뒤 포커스를 예약하고 true
  function showServerFieldErrors(error: Error) {
    const firstErrorField = applyServerFieldErrors(error, setError)
    fieldToFocusRef.current = firstErrorField
    return firstErrorField !== null
  }

  function showSaveFailed(title: string, error: Error) {
    showToast({ title, description: getServerErrorMessage(error), icon: 'error' })
  }

  // 현재 비밀번호 불일치가 가장 흔한 실패라 비밀번호를 먼저 바꿔 실패 시 아무것도 저장하지 않음
  async function save(values: AccountEditValues) {
    const passwordInput = toChangePasswordInput(values)

    // 새 프로필 이미지는 먼저 올려 실패하면 아무것도 저장하지 않음
    let uploadedImageFileKey: string | undefined
    if (values.profileImage) {
      try {
        const profileImage = await compressImage(values.profileImage, PROFILE_IMAGE_MAX_SIDE_PX)
        uploadedImageFileKey = (await uploadFile(profileImage, 'PROFILE_IMAGE')).fileKey
      } catch (error) {
        showSaveFailed(
          '프로필 이미지를 올리지 못했어요',
          error instanceof Error ? error : new Error(),
        )
        return
      }
    }
    // 조회로 바뀔 수 있는 name prop 대신 폼이 불러오거나 저장한 이름과 비교, 최신 서버 이름 덮어쓰기 방지
    const savedName = form.formState.defaultValues?.name ?? name
    const profileInput = toUpdateProfileInput(values, { savedName, uploadedImageFileKey })
    const isPhoneChanged = values.newPhone !== '' && values.newPhone === verifiedPhone
    if (!passwordInput && !profileInput && !isPhoneChanged) {
      return
    }

    if (passwordInput) {
      try {
        await changePassword.mutateAsync(passwordInput)
      } catch (error) {
        if (error instanceof Error && !showServerFieldErrors(error)) {
          showSaveFailed('비밀번호를 변경하지 못했어요', error)
        }
        return
      }
    }

    if (profileInput) {
      try {
        const account = await updateProfile.mutateAsync(profileInput)
        reset(createAccountEditValues(account.name))
        setVerifiedPhone(null)
      } catch (error) {
        if (!(error instanceof Error)) {
          return
        }
        const hasFieldError = showServerFieldErrors(error)

        // 비밀번호는 이미 바뀌어 칸 오류가 있어도 항상 알림
        if (passwordInput) {
          resetField('currentPassword')
          resetField('newPassword')
          resetField('newPasswordConfirm')
          showSaveFailed('비밀번호만 변경하고 나머지는 저장하지 못했어요', error)
        } else if (!hasFieldError) {
          showSaveFailed('정보를 저장하지 못했어요', error)
        }
        return
      }
    } else {
      reset(createAccountEditValues(name))
      setVerifiedPhone(null)
      // 프로필 저장 응답이 없어 바뀐 번호는 다시 조회
      if (isPhoneChanged) {
        void refreshMyAccount()
      }
    }

    showToast({ title: '정보를 저장했어요' })
  }

  return { save, verifiedPhone, setVerifiedPhone }
}

export { useAccountEditSave }
