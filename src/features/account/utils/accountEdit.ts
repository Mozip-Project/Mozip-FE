import type { AccountEditValues } from '@/features/account/schemas/accountEditSchema'
import type { ChangePasswordInput, UpdateProfileInput } from '@/gql/graphql'
import { ApiError } from '@/lib/apiError'

const REQUEST_FAILED_MESSAGE = '잠시 후 다시 시도해 주세요.'

type ProfileChangeContext = {
  savedName: string
  /** 새로 고른 프로필 이미지를 올리고 받은 fileKey, 없으면 기존 이미지 유지 */
  uploadedImageFileKey?: string
}

// TODO: 휴대폰 인증·저장 오류 안내 문구 디자인 확인 필요, 지금은 서버 메시지 표시
function getServerErrorMessage(error: Error) {
  return error instanceof ApiError ? error.message : REQUEST_FAILED_MESSAGE
}

// 비밀번호 칸을 비워 두면 변경하지 않음, 입력 규칙은 폼 검증이 먼저 확인
function toChangePasswordInput({
  currentPassword,
  newPassword,
}: AccountEditValues): ChangePasswordInput | null {
  if (!currentPassword && !newPassword) {
    return null
  }
  return { currentPassword, newPassword }
}

// 서버의 profileImageUrl 입력은 이름과 달리 fileKey, 저장된 사진만 지웠으면 빈 문자열로 기본 아바타 요청
function getProfileImageUrlInput(isProfileImageRemoved: boolean, uploadedImageFileKey?: string) {
  if (uploadedImageFileKey) {
    return uploadedImageFileKey
  }
  return isProfileImageRemoved ? '' : undefined
}

// 바뀐 이름·새 프로필 이미지(또는 지움)만 보내고, 모두 그대로면 요청하지 않음
// 번호는 인증 확인 때 서버가 이미 바꿔 보내지 않음
function toUpdateProfileInput(
  { name, isProfileImageRemoved }: AccountEditValues,
  { savedName, uploadedImageFileKey }: ProfileChangeContext,
): UpdateProfileInput | null {
  const trimmedName = name.trim()
  const isNameChanged = trimmedName !== savedName
  const profileImageUrl = getProfileImageUrlInput(isProfileImageRemoved, uploadedImageFileKey)

  if (!isNameChanged && profileImageUrl === undefined) {
    return null
  }
  return {
    ...(isNameChanged ? { name: trimmedName } : {}),
    ...(profileImageUrl === undefined ? {} : { profileImageUrl }),
  }
}

export { getServerErrorMessage, toChangePasswordInput, toUpdateProfileInput }
