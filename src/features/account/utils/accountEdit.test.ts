import { describe, expect, it } from 'vitest'
import type { AccountEditValues } from '@/features/account/schemas/accountEditSchema'
import { toChangePasswordInput, toUpdateProfileInput } from './accountEdit'

const VALUES: AccountEditValues = {
  profileImage: null,
  isProfileImageRemoved: false,
  name: '김모집',
  newPhone: '',
  verificationCode: '',
  currentPassword: '',
  newPassword: '',
  newPasswordConfirm: '',
}
const CONTEXT = { savedName: '김모집', verifiedPhone: null }

describe('toChangePasswordInput', () => {
  it('비밀번호 칸이 비어 있으면 변경하지 않음', () => {
    expect(toChangePasswordInput(VALUES)).toBeNull()
  })

  it('현재·새 비밀번호를 입력하면 변경 입력으로 만듦', () => {
    expect(
      toChangePasswordInput({
        ...VALUES,
        currentPassword: 'mozip1234!',
        newPassword: 'newpass123!',
        newPasswordConfirm: 'newpass123!',
      }),
    ).toEqual({ currentPassword: 'mozip1234!', newPassword: 'newpass123!' })
  })
})

describe('toUpdateProfileInput', () => {
  it('이름과 번호가 그대로면 요청하지 않음', () => {
    expect(toUpdateProfileInput(VALUES, CONTEXT)).toBeNull()
  })

  it('앞뒤 공백만 다른 이름은 바뀌지 않은 것으로 봄', () => {
    expect(toUpdateProfileInput({ ...VALUES, name: ' 김모집 ' }, CONTEXT)).toBeNull()
  })

  it('바뀐 이름은 공백을 지워 보냄', () => {
    expect(toUpdateProfileInput({ ...VALUES, name: ' 이모집 ' }, CONTEXT)).toEqual({
      name: '이모집',
    })
  })

  it('인증한 번호만 숫자로 바꿔 보냄', () => {
    expect(
      toUpdateProfileInput(
        { ...VALUES, newPhone: '010-9876-5432' },
        { ...CONTEXT, verifiedPhone: '010-9876-5432' },
      ),
    ).toEqual({ phone: '01098765432' })
  })

  it('새 프로필 이미지만 바꿔도 올린 주소를 보냄', () => {
    expect(
      toUpdateProfileInput(VALUES, { ...CONTEXT, uploadedImageUrl: 'https://cdn.test/me.png' }),
    ).toEqual({ profileImageUrl: 'https://cdn.test/me.png' })
  })

  it('저장된 사진만 지우면 빈 주소로 기본 아바타 요청', () => {
    expect(toUpdateProfileInput({ ...VALUES, isProfileImageRemoved: true }, CONTEXT)).toEqual({
      profileImageUrl: '',
    })
  })

  it('지운 뒤 새 이미지를 올리면 올린 주소를 보냄', () => {
    expect(
      toUpdateProfileInput(
        { ...VALUES, isProfileImageRemoved: true },
        { ...CONTEXT, uploadedImageUrl: 'https://cdn.test/me.png' },
      ),
    ).toEqual({ profileImageUrl: 'https://cdn.test/me.png' })
  })

  it('인증하지 않은 번호는 보내지 않음', () => {
    expect(
      toUpdateProfileInput(
        { ...VALUES, newPhone: '010-9876-5432' },
        { ...CONTEXT, verifiedPhone: '010-1111-2222' },
      ),
    ).toBeNull()
  })
})
