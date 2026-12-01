'use client'

import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { Button } from '@/components/ui/Button/button'
import { TextField } from '@/components/ui/TextField/textField'
import { useLogin } from '@/features/auth/hooks/useLogin'
import { formatPhoneNumber } from '@/utils/phone'

// 서버 LoginRequest 비밀번호 상한
const PASSWORD_MAX_LENGTH = 64
const LOGIN_MISMATCH_MESSAGE = '휴대폰 번호 또는 비밀번호가 맞지 않아요. 다시 확인해 주세요.'
// TextField가 props를 마지막에 펼쳐 undefined를 넘기면 자체 클릭 표시를 덮어써 숨길 때만 전달
const POINTER_FOCUS_PROPS = { 'data-pointer-focus': '' }

function LoginForm() {
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const passwordRef = useRef<HTMLInputElement>(null)
  // 마우스로 제출했으면 오류 칸으로 옮긴 포커스도 클릭 포커스처럼 링 숨김, 키보드 제출은 링 유지
  const isSubmitByPointerRef = useRef(false)
  const [isPasswordPointerFocus, setIsPasswordPointerFocus] = useState(false)
  const { login, isLoggingIn, isMismatch, clearLoginError } = useLogin({
    onMismatch: focusPasswordOnMismatch,
  })
  const canSubmit = phone !== '' && password !== '' && !isLoggingIn

  function focusPasswordOnMismatch() {
    // 포커스 전에 표시를 반영해 링이 한 프레임 보이는 것 방지
    flushSync(() => setIsPasswordPointerFocus(isSubmitByPointerRef.current))
    passwordRef.current?.focus()
  }

  function handlePhoneChange(event: ChangeEvent<HTMLInputElement>) {
    setPhone(formatPhoneNumber(event.target.value))
    clearLoginError()
  }

  function handlePasswordChange(event: ChangeEvent<HTMLInputElement>) {
    setPassword(event.target.value)
    clearLoginError()
  }

  function handleSubmitPointerDown() {
    isSubmitByPointerRef.current = true
  }

  function handleFormKeyDown() {
    isSubmitByPointerRef.current = false
  }

  function handlePasswordBlur() {
    setIsPasswordPointerFocus(false)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSubmit) {
      return
    }
    login({ phone, password })
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      onKeyDown={handleFormKeyDown}
      className="flex flex-col gap-gap-xl"
    >
      <div className="flex flex-col gap-gap-l">
        <TextField
          value={phone}
          onChange={handlePhoneChange}
          // 요청 중 수정한 값에 이전 요청의 불일치 안내가 붙는 것 방지
          readOnly={isLoggingIn}
          label="휴대폰 번호"
          type="tel"
          inputMode="numeric"
          // 로그인 아이디 칸, tel 자동 완성의 +82 형식 방지
          autoComplete="username"
          placeholder="휴대폰 번호를 입력해 주세요"
        />
        <TextField
          {...(isPasswordPointerFocus ? POINTER_FOCUS_PROPS : {})}
          ref={passwordRef}
          value={password}
          onChange={handlePasswordChange}
          onBlur={handlePasswordBlur}
          readOnly={isLoggingIn}
          label="비밀번호"
          type="password"
          autoComplete="current-password"
          maxLength={PASSWORD_MAX_LENGTH}
          placeholder="비밀번호를 입력해 주세요"
          aria-invalid={isMismatch}
          helper={isMismatch ? LOGIN_MISMATCH_MESSAGE : undefined}
        />
        {/* 비밀번호 칸 Enter 제출은 포커스가 그대로라 helper 대신 알림, 영역은 항상 유지 */}
        <p role="alert" className="sr-only">
          {isMismatch ? LOGIN_MISMATCH_MESSAGE : ''}
        </p>
      </div>
      <Button
        type="submit"
        disabled={!canSubmit}
        onPointerDown={handleSubmitPointerDown}
        className="w-full"
      >
        {isLoggingIn ? '로그인 중…' : '로그인하기'}
      </Button>
    </form>
  )
}

export { LoginForm }
