'use client'

import { Collapsible } from 'radix-ui'
import { useController, useWatch, type Control } from 'react-hook-form'
import { Button } from '@/components/ui/Button/button'
import { FieldLabel } from '@/components/ui/FieldLabel/fieldLabel'
import { SegmentGroup } from '@/components/ui/SegmentGroup/segmentGroup'
import { SegmentOption } from '@/components/ui/SegmentGroup/segmentOption'
import { TextField } from '@/components/ui/TextField/textField'
import { VerifiedBadge } from '@/components/ui/VerifiedBadge/verifiedBadge'
import { useRegisterOrganizationSchoolQuery } from '@/features/organization/api/queries'
import { useOrganizationNameCheck } from '@/features/organization/hooks/useOrganizationNameCheck'
import {
  ORGANIZATION_SCOPE_LABEL,
  ORGANIZATION_TYPE_LABEL,
  type OrganizationRegisterValues,
} from '@/features/organization/types'
import { isOneOf } from '@/utils/isOneOf'

const ORGANIZATION_TYPES = ['CLUB', 'ACADEMIC', 'STUDENT_COUNCIL'] as const
const ORGANIZATION_SCOPES = ['CAMPUS', 'UNION'] as const
// SegmentGroup 기본 4px 대신 이름 입력칸·중복 확인 버튼과 같은 간격
const SEGMENT_GAP_CLASS = '[&>[role=radiogroup]]:gap-gap-s'

type OrganizationInfoStepProps = {
  control: Control<OrganizationRegisterValues>
  rejectedName: string | null
  onNext: () => void
}

// 이름 중복 확인을 통과하고 유형·범위를 모두 골라야 다음 단계 가능
function isInfoStepComplete({
  name,
  checkedName,
  type,
  scope,
}: Pick<OrganizationRegisterValues, 'name' | 'checkedName' | 'type' | 'scope'>) {
  const isNameChecked = name.trim() !== '' && checkedName === name.trim()
  return isNameChecked && type !== null && scope !== null
}

function OrganizationInfoStep({ control, rejectedName, onNext }: OrganizationInfoStepProps) {
  const nameCheck = useOrganizationNameCheck({ control, rejectedName })
  const { field: typeField } = useController({ control, name: 'type' })
  const { field: scopeField } = useController({ control, name: 'scope' })
  const { data: school } = useRegisterOrganizationSchoolQuery()
  const isStudentCouncil = typeField.value === 'STUDENT_COUNCIL'
  const checkedName = useWatch({ control, name: 'checkedName' })
  const canMoveNext = isInfoStepComplete({
    name: nameCheck.nameField.value,
    checkedName,
    type: typeField.value,
    scope: scopeField.value,
  })

  // 학생회는 교내만 가능해 연합을 골라 두었으면 교내로 바꿈
  function handleTypeChange(value: string) {
    const nextType = isOneOf(ORGANIZATION_TYPES, value) ? value : null
    typeField.onChange(nextType)
    if (nextType === 'STUDENT_COUNCIL' && scopeField.value === 'UNION') {
      scopeField.onChange('CAMPUS')
    }
  }

  // 고른 범위를 다시 눌러도 선택 유지, 학교 칸이 접혔다 펴지는 것 방지
  function handleScopeChange(value: string) {
    if (isOneOf(ORGANIZATION_SCOPES, value)) {
      scopeField.onChange(value)
    }
  }

  return (
    <>
      <h1 className="text-title3 font-bold text-neutral">단체 정보를 알려 주세요</h1>
      <div className="flex flex-col gap-gap-l">
        <div className="flex flex-col gap-gap-s">
          <FieldLabel id="organization-type-label" label="단체 유형" required />
          <SegmentGroup
            aria-labelledby="organization-type-label"
            value={typeField.value ?? ''}
            onValueChange={handleTypeChange}
            className={SEGMENT_GAP_CLASS}
          >
            {ORGANIZATION_TYPES.map((type) => (
              <SegmentOption key={type} value={type}>
                {ORGANIZATION_TYPE_LABEL[type]}
              </SegmentOption>
            ))}
          </SegmentGroup>
        </div>

        {/* 교내 단체는 학교 인증 정보의 학교로 고정, 연합은 학교 없음 */}
        <Collapsible.Root open={scopeField.value === 'CAMPUS'}>
          <div className="flex flex-col gap-gap-s">
            <FieldLabel id="organization-scope-label" label="공고 범위" required />
            <SegmentGroup
              aria-labelledby="organization-scope-label"
              value={scopeField.value ?? ''}
              onValueChange={handleScopeChange}
              className={SEGMENT_GAP_CLASS}
            >
              {ORGANIZATION_SCOPES.map((scope) => (
                <SegmentOption
                  key={scope}
                  value={scope}
                  // 학생회는 연합 단체로 등록할 수 없음
                  disabled={isStudentCouncil && scope === 'UNION'}
                >
                  {ORGANIZATION_SCOPE_LABEL[scope]}
                </SegmentOption>
              ))}
            </SegmentGroup>
          </div>
          <Collapsible.Content className="overflow-hidden motion-safe:data-[state=closed]:animate-collapsible-up motion-safe:data-[state=open]:animate-collapsible-down">
            <TextField
              label="학교"
              value={school?.name ?? ''}
              helper="학교 인증 정보로 자동 입력돼요"
              required
              disabled
              readOnly
              className="pt-gap-l"
            />
          </Collapsible.Content>
        </Collapsible.Root>

        <div className="flex items-start gap-gap-s">
          <TextField
            {...nameCheck.nameField}
            onChange={nameCheck.handleNameChange}
            onKeyDown={nameCheck.handleNameKeyDown}
            onPaste={nameCheck.handleNamePaste}
            label="단체 이름"
            placeholder="단체명을 입력해 주세요"
            maxLength={nameCheck.maxLength}
            required
            readOnly={nameCheck.isChecking}
            aria-invalid={nameCheck.errorMessage !== undefined}
            helper={nameCheck.errorMessage}
            trailing={nameCheck.isChecked && <VerifiedBadge label="사용 가능" />}
            className="min-w-0 flex-1"
          />
          {!nameCheck.isChecked && (
            <Button
              disabled={!nameCheck.canCheck}
              onClick={nameCheck.handleCheck}
              className="mt-7 min-w-33.25"
            >
              중복 확인
            </Button>
          )}
        </div>
        <p role="status" className="sr-only">
          {nameCheck.checkStatus}
        </p>
      </div>
      <Button disabled={!canMoveNext} onClick={onNext} className="w-full">
        다음
      </Button>
    </>
  )
}

export { OrganizationInfoStep, isInfoStepComplete }
