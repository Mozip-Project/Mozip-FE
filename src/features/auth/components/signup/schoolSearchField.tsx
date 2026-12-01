'use client'

import { useId } from 'react'
import { TextField } from '@/components/ui/TextField/textField'
import { useSchoolSearch } from '@/features/auth/hooks/useSchoolSearch'
import type { SignupValues } from '@/features/auth/types'
import { SchoolMenu } from './schoolMenu'
import type { Control } from 'react-hook-form'

type SchoolSearchFieldProps = {
  control: Control<SignupValues>
  // 메일 인증을 마치면 학교도 바꾸지 않음
  isLocked: boolean
}

function SchoolSearchField({ control, isLocked }: SchoolSearchFieldProps) {
  const listboxId = useId()
  const {
    queryField,
    trimmedQuery,
    schools,
    canEnterManually,
    activeIndex,
    isMenuOpen,
    selectSchool,
    selectManualSchool,
    handleQueryChange,
    handleKeyDown,
    handleFocus,
    handleBlur,
  } = useSchoolSearch(control)
  const getOptionId = (index: number) => `${listboxId}-${index}`

  return (
    <div className="relative">
      <TextField
        {...queryField}
        onChange={(event) => handleQueryChange(event.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={handleFocus}
        onBlur={handleBlur}
        label="학교"
        placeholder="학교명을 검색해 주세요"
        autoComplete="off"
        required
        readOnly={isLocked}
        role="combobox"
        aria-expanded={isMenuOpen}
        aria-controls={isMenuOpen ? listboxId : undefined}
        aria-autocomplete="list"
        aria-activedescendant={
          isMenuOpen && activeIndex >= 0 ? getOptionId(activeIndex) : undefined
        }
      />
      {isMenuOpen && (
        <SchoolMenu
          id={listboxId}
          schools={schools}
          canEnterManually={canEnterManually}
          query={trimmedQuery}
          activeIndex={activeIndex}
          getOptionId={getOptionId}
          onSelect={selectSchool}
          onSelectManual={selectManualSchool}
        />
      )}
    </div>
  )
}

export { SchoolSearchField }
