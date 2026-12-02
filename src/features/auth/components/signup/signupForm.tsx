'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { useLayoutEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { StepList } from '@/components/ui/StepList/stepList'
import { useSignup } from '@/features/auth/hooks/useSignup'
import { signupSchema } from '@/features/auth/schemas/signupSchema'
import type { SignupValues } from '@/features/auth/types'
import { useLeaveConfirm } from '@/hooks/useLeaveConfirm'
import { PhoneStep, isPhoneStepComplete } from './phoneStep'
import { ProfileStep } from './profileStep'
import { SchoolStep, isSchoolStepComplete } from './schoolStep'
import { SignupLeaveDialog } from './signupLeaveDialog'
import type { Route } from 'next'

const SIGNUP_STEPS = [
  { id: 'phone', label: '휴대폰 인증' },
  { id: 'school', label: '학교 인증' },
  { id: 'profile', label: '기본정보' },
] as const

const DEFAULT_VALUES = {
  phone: '',
  verificationCode: '',
  verifiedPhone: null,
  isServiceTermsAgreed: false,
  isPrivacyTermsAgreed: false,
  isMarketingAgreed: false,
  schoolQuery: '',
  school: null,
  schoolEmail: '',
  schoolEmailCode: '',
  verifiedSchoolEmail: null,
  profileImage: null,
  name: '',
  password: '',
  passwordConfirm: '',
} satisfies SignupValues

const SCHOOL_STEP_INDEX = 1

// 마지막 기본정보 단계는 가입으로 끝나 이동 조건이 필요 없음
const STEP_COMPLETE_CHECKS = [isPhoneStepComplete, isSchoolStepComplete] as const

// 다른 화면으로 이동해도 상태가 남으므로(Activity) 숨겨질 때 새 폼으로 교체해 처음부터 시작
function SignupForm() {
  const [formKey, setFormKey] = useState(0)

  useLayoutEffect(() => () => setFormKey((previous) => previous + 1), [])

  return <SignupSteps key={formKey} />
}

// 단계를 오가도 입력값·인증 상태가 남도록 폼 하나로 관리
function SignupSteps() {
  const { control, formState, getValues, setValue, trigger, handleSubmit } = useForm<SignupValues>({
    // 기본정보 칸은 포커스가 빠질 때 검사
    mode: 'onBlur',
    resolver: zodResolver(signupSchema),
    defaultValues: DEFAULT_VALUES,
  })
  const [currentIndex, setCurrentIndex] = useState(0)
  const [furthestIndex, setFurthestIndex] = useState(0)
  // 나머지 입력값은 두고 학교 메일 인증만 풀어 학교 인증 단계로 돌아감, 인증 전에는 다음이 막혀 다시 가입 요청이 나가지 않음
  const { submitSignup, isSigningUp } = useSignup({
    onSchoolVerificationExpired: () => {
      setValue('verifiedSchoolEmail', null)
      setValue('schoolEmailCode', '')
      setCurrentIndex(SCHOOL_STEP_INDEX)
    },
  })
  const router = useRouter()
  // 무엇이든 입력한 뒤부터 확인, 가입 후 이동할 때는 묻지 않음
  const leaveConfirm = useLeaveConfirm(formState.isDirty && !isSigningUp, {
    shouldConfirmBack: true,
  })

  function isStepComplete(index: number) {
    const isComplete = STEP_COMPLETE_CHECKS[index]
    return isComplete ? isComplete(getValues()) : false
  }

  function moveToStep(index: number) {
    setCurrentIndex(index)
    setFurthestIndex((previous) => Math.max(previous, index))
  }

  function handleLeave() {
    if (leaveConfirm.isBackPending) {
      leaveConfirm.leaveByBack()
      return
    }
    if (!leaveConfirm.pendingHref) {
      return
    }
    const href = leaveConfirm.pendingHref
    leaveConfirm.cancelLeave()
    // 이탈 확인 hook이 같은 앱 안 주소만 보관
    router.push(href as Route)
  }

  return (
    <div className="flex flex-col gap-gap-xl">
      <StepList
        label="회원가입 단계"
        steps={SIGNUP_STEPS}
        currentIndex={currentIndex}
        stepSelection={{ furthestIndex, isStepComplete, onSelect: moveToStep }}
      />
      {currentIndex === 0 && <PhoneStep control={control} onNext={() => moveToStep(1)} />}
      {currentIndex === 1 && <SchoolStep control={control} onNext={() => moveToStep(2)} />}
      {currentIndex === 2 && (
        <ProfileStep
          control={control}
          trigger={trigger}
          isSubmitting={isSigningUp}
          onSubmit={(event) => void handleSubmit(submitSignup)(event)}
        />
      )}
      <SignupLeaveDialog
        open={leaveConfirm.pendingHref !== null || leaveConfirm.isBackPending}
        onStay={leaveConfirm.cancelLeave}
        onLeave={handleLeave}
      />
    </div>
  )
}

export { SignupForm }
