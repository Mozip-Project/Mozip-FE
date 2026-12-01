'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { StepList } from '@/components/ui/StepList/stepList'
import { useOrganizationRegisterSubmit } from '@/features/organization/hooks/useOrganizationRegisterSubmit'
import { useProofFileUpload } from '@/features/organization/hooks/useProofFileUpload'
import { ORGANIZATION_PENDING_PATH, ORGANIZATION_START_PATH } from '@/features/organization/routes'
import type { OrganizationRegisterValues } from '@/features/organization/types'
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

// 단계를 오가도 입력값·인증 상태가 남도록 폼 하나로 관리
function OrganizationRegisterForm() {
  const { control, formState, getValues, setValue } = useForm<OrganizationRegisterValues>({
    defaultValues: DEFAULT_VALUES,
  })
  const [currentIndex, setCurrentIndex] = useState(0)
  const proofFileUpload = useProofFileUpload({ getValues, setValue })
  const [furthestIndex, setFurthestIndex] = useState(0)
  const router = useRouter()
  // 새로고침해도 서버 심사 상태로 다시 보이도록 심사 대기 화면은 별도 경로
  const { submitOrganization, isSubmitting } = useOrganizationRegisterSubmit({
    onSubmitted: () => router.replace(ORGANIZATION_PENDING_PATH),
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

  // 어디로 나가려 했든 운영진 시작으로(Figma 주석 5460:114040)
  function handleLeave() {
    leaveConfirm.cancelLeave()
    router.push(ORGANIZATION_START_PATH)
  }

  return (
    <div className="flex flex-col gap-gap-xl">
      <StepList
        label="새 단체 등록 단계"
        steps={ORGANIZATION_REGISTER_STEPS}
        currentIndex={currentIndex}
        stepSelection={
          isSubmitting ? undefined : { furthestIndex, isStepComplete, onSelect: moveToStep }
        }
      />
      {currentIndex === 0 && (
        <OrganizationInfoStep control={control} onNext={() => moveToStep(1)} />
      )}
      {currentIndex === 1 && (
        <OrganizationCertificationStep
          control={control}
          isSubmitting={isSubmitting}
          onSubmit={() => submitOrganization(getValues())}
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
