import { useState, type KeyboardEvent } from 'react'
import { useController, type Control } from 'react-hook-form'
import { useSchoolsQuery } from '@/features/auth/api/queries'
import type { SelectedSchool, SignupValues } from '@/features/auth/types'
import { useDebounce } from '@/hooks/useDebounce'

// 학교명 입력·검색 목록·선택을 관리, 학교가 바뀌면 이전 학교로 입력한 메일은 비움
function useSchoolSearch(control: Control<SignupValues>) {
  const { field: queryField } = useController({ control, name: 'schoolQuery' })
  const { field: schoolField } = useController({ control, name: 'school' })
  const { field: emailField } = useController({ control, name: 'schoolEmail' })
  const { field: codeField } = useController({ control, name: 'schoolEmailCode' })
  const [debouncedQuery, setDebouncedQuery] = useState(queryField.value)
  const [isFocused, setIsFocused] = useState(false)
  const [isMenuDismissed, setIsMenuDismissed] = useState(false)
  // 0부터 검색 결과, 결과가 없으면 0이 직접 입력
  const [storedActiveIndex, setActiveIndex] = useState(-1)
  const queryDebounce = useDebounce()
  // 입력을 멈춘 뒤 조회해 입력할 때마다 요청하지 않음
  const schoolsQuery = useSchoolsQuery(debouncedQuery)

  const trimmedQuery = queryField.value.trim()
  const isSchoolSelected = schoolField.value !== null
  // 기다리는 동안 남은 이전 입력어의 결과는 현재 입력어를 포함하는 것만
  const schools = (schoolsQuery.data ?? []).filter((school) => school.name.includes(trimmedQuery))
  const isSearchSettled =
    debouncedQuery.trim() === trimmedQuery &&
    schoolsQuery.isSuccess &&
    !schoolsQuery.isPlaceholderData
  const canEnterManually = isSearchSettled && schools.length === 0
  const optionCount = canEnterManually ? 1 : schools.length
  // 늦게 온 검색 결과로 목록이 줄면 범위 밖 위치는 선택 없음으로 처리
  const activeIndex = storedActiveIndex < optionCount ? storedActiveIndex : -1
  const isMenuOpen =
    isFocused && !isMenuDismissed && !isSchoolSelected && trimmedQuery !== '' && optionCount > 0

  function changeSchool(school: SelectedSchool | null) {
    schoolField.onChange(school)
    emailField.onChange('')
    codeField.onChange('')
  }

  function selectSchool(school: SelectedSchool) {
    changeSchool(school)
    queryField.onChange(school.name)
    setActiveIndex(-1)
  }

  function selectManualSchool() {
    selectSchool({ id: null, name: trimmedQuery, emailDomain: null })
  }

  function selectOption(index: number) {
    if (canEnterManually) {
      selectManualSchool()
      return
    }
    const school = schools[index]
    if (school) {
      selectSchool(school)
    }
  }

  function handleQueryChange(nextQuery: string) {
    queryField.onChange(nextQuery)
    queryDebounce.schedule(() => setDebouncedQuery(nextQuery))
    if (isSchoolSelected) {
      changeSchool(null)
    }
    setIsMenuDismissed(false)
    setActiveIndex(-1)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // 한글 조합 중 Enter의 중복 선택 방지
    if (event.nativeEvent.isComposing || !isMenuOpen) {
      return
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        setActiveIndex(activeIndex >= optionCount - 1 ? 0 : activeIndex + 1)
        break
      case 'ArrowUp':
        event.preventDefault()
        setActiveIndex(activeIndex <= 0 ? optionCount - 1 : activeIndex - 1)
        break
      case 'Enter':
        if (activeIndex >= 0) {
          event.preventDefault()
          selectOption(activeIndex)
        }
        break
      case 'Escape':
        setIsMenuDismissed(true)
        setActiveIndex(-1)
        break
    }
  }

  return {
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
    handleFocus: () => setIsFocused(true),
    handleBlur: () => {
      setIsFocused(false)
      queryField.onBlur()
    },
  }
}

export { useSchoolSearch }
