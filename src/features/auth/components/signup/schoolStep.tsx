'use client'

import { useWatch, type Control } from 'react-hook-form'
import { Button } from '@/components/ui/Button/button'
import type { SignupValues } from '@/features/auth/types'
import { SchoolEmailFields } from './schoolEmailFields'
import { SchoolSearchField } from './schoolSearchField'

type SchoolStepProps = {
  control: Control<SignupValues>
  onNext: () => void
}

// 학교 메일 인증을 마쳐야 다음 단계 가능
function isSchoolStepComplete({ verifiedSchoolEmail }: Pick<SignupValues, 'verifiedSchoolEmail'>) {
  return verifiedSchoolEmail !== null
}

function SchoolStep({ control, onNext }: SchoolStepProps) {
  const [school, verifiedSchoolEmail] = useWatch({
    control,
    name: ['school', 'verifiedSchoolEmail'],
  })
  const canMoveNext = isSchoolStepComplete({ verifiedSchoolEmail })

  return (
    <>
      <div className="flex flex-col gap-gap-s">
        <h1 className="text-title3 font-bold text-neutral">다니는 학교를 인증해 주세요</h1>
        <p className="text-body2 text-neutral-muted">
          학교 메일로 인증하면 우리 학교 공고를 바로 볼 수 있어요.
        </p>
      </div>
      <div className="flex flex-col gap-gap-l">
        <SchoolSearchField control={control} isLocked={canMoveNext} />
        {school && <SchoolEmailFields control={control} />}
      </div>
      <Button disabled={!canMoveNext} onClick={onNext} className="w-full">
        다음
      </Button>
    </>
  )
}

export { SchoolStep, isSchoolStepComplete }
