'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { StepList } from '@/components/ui/StepList/stepList'
import type { OrganizationRegisterValues } from '@/features/organization/types'
import { OrganizationInfoStep } from './organizationInfoStep'

const ORGANIZATION_REGISTER_STEPS = [
  { id: 'info', label: '단체 정보' },
  { id: 'certification', label: '단체 인증' },
] as const

const DEFAULT_VALUES = {
  name: '',
  type: null,
  scope: null,
} satisfies OrganizationRegisterValues

// 단계를 오가도 입력값이 남도록 폼 하나로 관리
function OrganizationRegisterForm() {
  const { control } = useForm<OrganizationRegisterValues>({ defaultValues: DEFAULT_VALUES })
  const [currentIndex, setCurrentIndex] = useState(0)

  return (
    <div className="flex flex-col gap-gap-xl">
      <StepList
        label="새 단체 등록 단계"
        steps={ORGANIZATION_REGISTER_STEPS}
        currentIndex={currentIndex}
      />
      {currentIndex === 0 && (
        <OrganizationInfoStep control={control} onNext={() => setCurrentIndex(1)} />
      )}
      {/* TODO: 단체 인증 단계 구현 */}
    </div>
  )
}

export { OrganizationRegisterForm }
