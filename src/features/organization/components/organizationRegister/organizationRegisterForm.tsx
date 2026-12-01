'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { StepList } from '@/components/ui/StepList/stepList'
import { useOrganizationRegisterSubmit } from '@/features/organization/hooks/useOrganizationRegisterSubmit'
import type { OrganizationRegisterValues } from '@/features/organization/types'
import { OrganizationCertificationStep } from './organizationCertificationStep'
import { OrganizationInfoStep, isInfoStepComplete } from './organizationInfoStep'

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
  const { control, getValues } = useForm<OrganizationRegisterValues>({
    defaultValues: DEFAULT_VALUES,
  })
  const [currentIndex, setCurrentIndex] = useState(0)
  const [furthestIndex, setFurthestIndex] = useState(0)
  // TODO: 심사 대기 화면(Figma 5460:113398)으로 이동
  const { submitOrganization, isSubmitting } = useOrganizationRegisterSubmit({
    onSubmitted: () => {},
  })

  // 마지막 단계는 심사 요청으로 끝나 이동 조건이 필요 없음
  function isStepComplete(index: number) {
    return index === 0 && isInfoStepComplete(getValues())
  }

  function moveToStep(index: number) {
    setCurrentIndex(index)
    setFurthestIndex((previous) => Math.max(previous, index))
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
          onSubmit={() => void submitOrganization(getValues())}
        />
      )}
    </div>
  )
}

export { OrganizationRegisterForm }
