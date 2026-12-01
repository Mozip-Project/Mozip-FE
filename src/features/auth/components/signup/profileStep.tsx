'use client'

import { useId, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { useController, useWatch, type Control, type UseFormTrigger } from 'react-hook-form'
import CheckIcon from '@/assets/icons/check.svg'
import { Button } from '@/components/ui/Button/button'
import { TextField } from '@/components/ui/TextField/textField'
import {
  NAME_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  isPasswordValid,
  signupSchema,
} from '@/features/auth/schemas/signupSchema'
import type { SignupValues } from '@/features/auth/types'
import { ProfilePhotoField } from './profilePhotoField'

const PASSWORD_RULE_HELPER = '영문, 숫자, 특수문자 포함 8자 이상'
const PASSWORD_MATCH_MESSAGE = '비밀번호가 일치해요'

type PasswordCheckMessageProps = {
  id: string
  children: ReactNode
}

// 조건을 채운 입력 아래 초록 체크 안내, 입력칸 helper와 같은 간격·크기
function PasswordCheckMessage({ id, children }: PasswordCheckMessageProps) {
  return (
    <p id={id} className="flex items-center gap-gap-xs text-label2 font-normal text-positive">
      <CheckIcon aria-hidden className="size-3.5 shrink-0" />
      {children}
    </p>
  )
}

type ProfileStepProps = {
  control: Control<SignupValues>
  trigger: UseFormTrigger<SignupValues>
  isSubmitting: boolean
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

function ProfileStep({ control, trigger, isSubmitting, onSubmit }: ProfileStepProps) {
  const passwordCheckId = useId()
  const confirmCheckId = useId()
  // 오류 문구는 포커스가 빠질 때 보여 주고, 가입하기·체크 표시는 입력할 때마다 바로 판단
  const values = useWatch({ control })
  const isFormComplete = signupSchema.safeParse(values).success
  const { field: nameField, fieldState: nameState } = useController({ control, name: 'name' })
  const { field: passwordField, fieldState: passwordState } = useController({
    control,
    name: 'password',
  })
  const { field: confirmField, fieldState: confirmState } = useController({
    control,
    name: 'passwordConfirm',
  })
  const password = values.password ?? ''
  const passwordConfirm = values.passwordConfirm ?? ''
  const isPasswordChecked = !passwordState.invalid && isPasswordValid(password)
  const isConfirmChecked =
    !confirmState.invalid && passwordConfirm !== '' && passwordConfirm === password
  const canSubmit = isFormComplete && !isSubmitting

  // 확인 칸을 이미 검사했으면 비밀번호를 고칠 때 일치 여부도 다시 확인
  function handlePasswordChange(event: ChangeEvent<HTMLInputElement>) {
    passwordField.onChange(event)
    if (confirmState.isTouched) {
      void trigger('passwordConfirm')
    }
  }

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-gap-xl">
      <h1 className="text-title3 font-bold text-neutral">기본 정보를 입력해 주세요</h1>
      <ProfilePhotoField control={control} />
      <div className="flex flex-col gap-gap-l">
        <TextField
          {...nameField}
          label="이름"
          placeholder="실명을 입력해 주세요"
          autoComplete="name"
          maxLength={NAME_MAX_LENGTH}
          required
          aria-invalid={nameState.invalid}
          helper={nameState.error?.message}
        />
        <div className="flex flex-col gap-gap-s">
          <TextField
            {...passwordField}
            onChange={handlePasswordChange}
            label="비밀번호"
            type="password"
            placeholder="비밀번호를 입력해 주세요"
            autoComplete="new-password"
            maxLength={PASSWORD_MAX_LENGTH}
            required
            aria-invalid={passwordState.invalid}
            aria-describedby={isPasswordChecked ? passwordCheckId : undefined}
            helper={
              isPasswordChecked ? undefined : (passwordState.error?.message ?? PASSWORD_RULE_HELPER)
            }
          />
          {isPasswordChecked && (
            <PasswordCheckMessage id={passwordCheckId}>{PASSWORD_RULE_HELPER}</PasswordCheckMessage>
          )}
        </div>
        <div className="flex flex-col gap-gap-s">
          <TextField
            {...confirmField}
            label="비밀번호 확인"
            type="password"
            placeholder="비밀번호를 한 번 더 입력해 주세요"
            autoComplete="new-password"
            maxLength={PASSWORD_MAX_LENGTH}
            required
            aria-invalid={confirmState.invalid}
            aria-describedby={isConfirmChecked ? confirmCheckId : undefined}
            helper={confirmState.error?.message}
          />
          {isConfirmChecked && (
            <PasswordCheckMessage id={confirmCheckId}>
              {PASSWORD_MATCH_MESSAGE}
            </PasswordCheckMessage>
          )}
        </div>
      </div>
      <Button type="submit" disabled={!canSubmit} className="w-full">
        {isSubmitting ? '가입하는 중' : '가입하기'}
      </Button>
    </form>
  )
}

export { ProfileStep }
