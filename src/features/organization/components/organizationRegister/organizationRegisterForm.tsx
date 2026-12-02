'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { InlineNotice } from '@/components/ui/InlineNotice/inlineNotice'
import { StepList } from '@/components/ui/StepList/stepList'
import { useOrganizationRegisterSubmit } from '@/features/organization/hooks/useOrganizationRegisterSubmit'
import { useProofFileUpload } from '@/features/organization/hooks/useProofFileUpload'
import { ORGANIZATION_PENDING_PATH, ORGANIZATION_START_PATH } from '@/features/organization/routes'
import type {
  OrganizationEmailError,
  OrganizationRegisterValues,
} from '@/features/organization/types'
import { toRejectedRegisterValues } from '@/features/organization/utils/organizationRegister'
import type { ReviewOrganization } from '@/features/organization/utils/organizationReview'
import { useLeaveConfirm } from '@/hooks/useLeaveConfirm'
import { OrganizationCertificationStep } from './organizationCertificationStep'
import { OrganizationInfoStep, isInfoStepComplete } from './organizationInfoStep'
import { OrganizationRegisterLeaveDialog } from './organizationRegisterLeaveDialog'

const ORGANIZATION_REGISTER_STEPS = [
  { id: 'info', label: '단체 정보' },
  { id: 'certification', label: '단체 인증' },
] as const

const DEFAULT_VALUES = {
  name: '',
  checkedName: null,
  type: null,
  scope: null,
  email: '',
  emailCode: '',
  verifiedEmail: null,
  proofLink: '',
  proofFile: null,
} satisfies OrganizationRegisterValues
// TODO: 반려 사유가 비어 있을 때 문구와 안내 모양 디자이너 확인 필요
const EMPTY_REJECT_REASON = '단체 정보를 확인하고 다시 심사를 요청해 주세요.'

type OrganizationRegisterFormProps = {
  // 반려 단체가 있으면 이전 입력을 채워 다시 신청(Figma 주석)
  rejectedOrganization: ReviewOrganization | null
}

// 단계를 오가도 입력값·인증 상태가 남도록 폼 하나로 관리
function OrganizationRegisterForm({ rejectedOrganization }: OrganizationRegisterFormProps) {
  const { control, formState, getValues, setValue, setFocus } = useForm<OrganizationRegisterValues>(
    {
      defaultValues: rejectedOrganization
        ? toRejectedRegisterValues(rejectedOrganization)
        : DEFAULT_VALUES,
    },
  )
  const [currentIndex, setCurrentIndex] = useState(0)
  const proofFileUpload = useProofFileUpload({ getValues, setValue })
  // 이전 입력이 채워져 있으면 단체 인증 단계로 바로 갈 수 있음
  const [furthestIndex, setFurthestIndex] = useState(rejectedOrganization ? 1 : 0)
  const [submitEmailError, setSubmitEmailError] = useState<OrganizationEmailError | null>(null)
  const [rejectedName, setRejectedName] = useState<string | null>(null)
  const router = useRouter()
  // 새로고침해도 서버 심사 상태로 다시 보이도록 심사 대기 화면은 별도 경로
  const { submitOrganization, isSubmitting } = useOrganizationRegisterSubmit({
    rejectedOrganizationId: rejectedOrganization?.id ?? null,
    onSubmitted: () => router.replace(ORGANIZATION_PENDING_PATH),
    onEmailRejected: handleEmailRejected,
    onNameRejected: handleNameRejected,
  })
  // 무엇이든 입력한 뒤부터 확인, 심사 요청 후 이동할 때는 묻지 않음
  const leaveConfirm = useLeaveConfirm(formState.isDirty && !isSubmitting, {
    shouldConfirmBack: true,
  })

  // 마지막 단계는 심사 요청으로 끝나 이동 조건이 필요 없음
  function isStepComplete(index: number) {
    return index === 0 && isInfoStepComplete(getValues())
  }

  function moveToStep(index: number) {
    setCurrentIndex(index)
    setFurthestIndex((previous) => Math.max(previous, index))
  }

  // 인증 완료를 풀어 다시 인증하게 하고 이유를 메일 칸에 표시
  function handleEmailRejected(error: OrganizationEmailError) {
    setValue('verifiedEmail', null)
    setValue('emailCode', '')
    setSubmitEmailError(error)
  }

  // 인증 완료 표시가 빠지며 입력칸이 다시 그려져 그린 뒤에 포커스
  useEffect(() => {
    if (submitEmailError) {
      setFocus('email')
    }
  }, [submitEmailError, setFocus])

  // 이름을 다시 고르도록 1단계로 돌려 이미 있는 이름이라고 안내
  function handleNameRejected(name: string) {
    setValue('checkedName', null)
    setRejectedName(name)
    setCurrentIndex(0)
  }

  // 1단계를 다시 그린 뒤에 포커스
  useEffect(() => {
    if (rejectedName) {
      setFocus('name')
    }
  }, [rejectedName, setFocus])

  // 어디로 나가려 했든 운영진 시작으로(Figma 주석 5460:114040)
  function handleLeave() {
    leaveConfirm.cancelLeave()
    router.push(ORGANIZATION_START_PATH)
  }

  return (
    <div className="flex flex-col gap-gap-xl">
      {rejectedOrganization && (
        <InlineNotice tone="warning" title="이전 심사에서 반려됐어요">
          {rejectedOrganization.rejectReason ?? EMPTY_REJECT_REASON}
        </InlineNotice>
      )}
      <StepList
        label="새 단체 등록 단계"
        steps={ORGANIZATION_REGISTER_STEPS}
        currentIndex={currentIndex}
        stepSelection={
          isSubmitting ? undefined : { furthestIndex, isStepComplete, onSelect: moveToStep }
        }
      />
      {currentIndex === 0 && (
        <OrganizationInfoStep
          control={control}
          rejectedName={rejectedName}
          onNext={() => moveToStep(1)}
        />
      )}
      {currentIndex === 1 && (
        <OrganizationCertificationStep
          control={control}
          isSubmitting={isSubmitting}
          onSubmit={() => submitOrganization(getValues())}
          submitEmailError={submitEmailError}
          onSubmitEmailErrorClear={() => setSubmitEmailError(null)}
          onFileSelect={proofFileUpload.selectFile}
          onFileReject={proofFileUpload.rejectFile}
          onFileRemove={proofFileUpload.removeFile}
        />
      )}
      <OrganizationRegisterLeaveDialog
        open={leaveConfirm.pendingHref !== null || leaveConfirm.isBackPending}
        onStay={leaveConfirm.cancelLeave}
        onLeave={handleLeave}
      />
    </div>
  )
}

export { OrganizationRegisterForm }
