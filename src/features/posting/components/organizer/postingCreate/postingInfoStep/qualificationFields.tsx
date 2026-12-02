'use client'

import { Controller, type Control } from 'react-hook-form'
import { TextField } from '@/components/ui/TextField/textField'
import type { PostingCreateValues } from '@/features/posting/schemas/postingCreateValues'
import {
  POSTING_INFO_MAX_LENGTH,
  validateOptionInput,
  type Qualification,
} from '@/features/posting/schemas/postingInfoSchema'
import { OptionGroup, type OptionGroupItem } from './optionGroup'

const QUALIFICATION_OPTIONS = [
  { value: 'student', label: '대학생' },
  { value: 'leaveOfAbsence', label: '휴학생' },
  { value: 'custom', label: '직접 입력' },
] satisfies OptionGroupItem<Qualification>[]

type QualificationFieldsProps = {
  control: Control<PostingCreateValues>
}

function QualificationFields({ control }: QualificationFieldsProps) {
  return (
    <Controller
      name="qualifications"
      control={control}
      render={({ field }) => (
        <OptionGroup
          label="지원 자격"
          required
          options={QUALIFICATION_OPTIONS}
          value={field.value}
          onChange={field.onChange}
        >
          {field.value.includes('custom') && (
            <Controller
              name="customQualification"
              control={control}
              rules={{ validate: (value) => validateOptionInput('customQualification', value) }}
              render={({ field: customField, fieldState }) => (
                <TextField
                  label="직접 입력"
                  placeholder="예) 1~3학년, 졸업 예정자 가능"
                  maxLength={POSTING_INFO_MAX_LENGTH.customQualification}
                  aria-invalid={fieldState.invalid}
                  helper={fieldState.error?.message}
                  {...customField}
                />
              )}
            />
          )}
        </OptionGroup>
      )}
    />
  )
}

export { QualificationFields }
