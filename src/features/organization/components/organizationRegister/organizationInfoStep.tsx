'use client'

import { useController, type Control } from 'react-hook-form'
import { Button } from '@/components/ui/Button/button'
import { FieldLabel } from '@/components/ui/FieldLabel/fieldLabel'
import { SegmentGroup } from '@/components/ui/SegmentGroup/segmentGroup'
import { SegmentOption } from '@/components/ui/SegmentGroup/segmentOption'
import { TextField } from '@/components/ui/TextField/textField'
import { useRegisterOrganizationSchoolQuery } from '@/features/organization/api/organizer/queries'
import type { OrganizationRegisterValues } from '@/features/organization/types'
import {
  ORGANIZATION_SCOPE_LABEL,
  ORGANIZATION_TYPE_LABEL,
} from '@/features/organization/utils/organizationProfile'
import { isOneOf } from '@/utils/isOneOf'

const ORGANIZATION_TYPES = ['CLUB', 'ACADEMIC', 'STUDENT_COUNCIL'] as const
const ORGANIZATION_SCOPES = ['CAMPUS', 'UNION'] as const

type OrganizationInfoStepProps = {
  control: Control<OrganizationRegisterValues>
  onNext: () => void
}

// 이름·유형·범위를 모두 채워야 다음 단계 가능
function isInfoStepComplete({
  name,
  type,
  scope,
}: Pick<OrganizationRegisterValues, 'name' | 'type' | 'scope'>) {
  return name.trim() !== '' && type !== null && scope !== null
}

function OrganizationInfoStep({ control, onNext }: OrganizationInfoStepProps) {
  const { field: nameField } = useController({ control, name: 'name' })
  const { field: typeField } = useController({ control, name: 'type' })
  const { field: scopeField } = useController({ control, name: 'scope' })
  const { data: school } = useRegisterOrganizationSchoolQuery()
  const canMoveNext = isInfoStepComplete({
    name: nameField.value,
    type: typeField.value,
    scope: scopeField.value,
  })

  return (
    <>
      <h1 className="text-title3 font-bold text-neutral">단체 정보를 알려 주세요</h1>
      <div className="flex flex-col gap-gap-l">
        <TextField {...nameField} label="단체 이름" placeholder="예) UXUX" required />
        <div className="flex flex-col gap-gap-s">
          <FieldLabel id="organization-type-label" label="단체 유형" required />
          <SegmentGroup
            aria-labelledby="organization-type-label"
            value={typeField.value ?? ''}
            onValueChange={(value) =>
              typeField.onChange(isOneOf(ORGANIZATION_TYPES, value) ? value : null)
            }
            className="w-90 max-w-full"
          >
            {ORGANIZATION_TYPES.map((type) => (
              <SegmentOption key={type} value={type}>
                {ORGANIZATION_TYPE_LABEL[type]}
              </SegmentOption>
            ))}
          </SegmentGroup>
        </div>
        <div className="flex flex-col gap-gap-s">
          <FieldLabel id="organization-scope-label" label="공고 범위" required />
          <SegmentGroup
            aria-labelledby="organization-scope-label"
            value={scopeField.value ?? ''}
            onValueChange={(value) =>
              scopeField.onChange(isOneOf(ORGANIZATION_SCOPES, value) ? value : null)
            }
            className="w-90 max-w-full"
          >
            {ORGANIZATION_SCOPES.map((scope) => (
              <SegmentOption key={scope} value={scope}>
                {ORGANIZATION_SCOPE_LABEL[scope]}
              </SegmentOption>
            ))}
          </SegmentGroup>
        </div>
        {/* 교내 단체는 학교 인증 정보의 학교로 고정, 연합은 학교 없음 */}
        {scopeField.value === 'CAMPUS' && (
          <TextField
            label="학교"
            value={school?.name ?? ''}
            helper="학교 인증 정보로 자동 입력돼요."
            required
            disabled
            readOnly
          />
        )}
      </div>
      <Button disabled={!canMoveNext} onClick={onNext} className="w-full">
        다음
      </Button>
    </>
  )
}

export { OrganizationInfoStep, isInfoStepComplete }
