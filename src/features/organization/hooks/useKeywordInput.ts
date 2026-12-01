import { useState, type KeyboardEvent } from 'react'
import { useKeywordSuggestionsQuery } from '@/features/organization/api/organizer/queries'
import { KEYWORD_MAX_COUNT } from '@/features/organization/schemas/organizationProfileSchema'
import { useDebounce } from '@/hooks/useDebounce'

// 빈 값·이미 있는 키워드·최대 개수면 그대로
function addKeyword(keywords: string[], input: string) {
  const keyword = input.trim()
  const canAdd =
    keyword !== '' && !keywords.includes(keyword) && keywords.length < KEYWORD_MAX_COUNT

  return canAdd ? [...keywords, keyword] : keywords
}

type UseKeywordInputOptions = {
  keywords: string[]
  onChange: (keywords: string[]) => void
}

// 입력어·추천 조회·메뉴 열림과 방향키 위치·키워드 추가와 삭제를 함께 관리
function useKeywordInput({ keywords, onChange }: UseKeywordInputOptions) {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const [isMenuDismissed, setIsMenuDismissed] = useState(false)
  // 0부터 추천 키워드, suggestions.length가 직접 추가
  const [activeIndex, setActiveIndex] = useState(-1)
  const queryDebounce = useDebounce()
  // 입력을 멈춘 뒤 추천을 조회해 입력할 때마다 요청하지 않음
  const suggestionsQuery = useKeywordSuggestionsQuery(debouncedQuery)

  const trimmedQuery = query.trim()
  const normalizedQuery = trimmedQuery.toLowerCase()
  // 기다리는 동안 남은 이전 입력어의 결과는 현재 입력어로 시작하는 것만, 이미 등록한 키워드는 제외
  const suggestions = (suggestionsQuery.data ?? []).filter(
    (suggestion) =>
      suggestion.toLowerCase().startsWith(normalizedQuery) && !keywords.includes(suggestion),
  )
  const directAddIndex = suggestions.length
  const isAtMaxCount = keywords.length >= KEYWORD_MAX_COUNT
  const isMenuOpen = isFocused && !isMenuDismissed && !isAtMaxCount && trimmedQuery !== ''

  function changeQuery(nextQuery: string) {
    setQuery(nextQuery)
    queryDebounce.schedule(() => setDebouncedQuery(nextQuery))
  }

  function selectKeyword(keyword: string) {
    onChange(addKeyword(keywords, keyword))
    changeQuery('')
    setActiveIndex(-1)
  }

  function removeKeyword(keyword: string) {
    onChange(keywords.filter((item) => item !== keyword))
  }

  function handleQueryChange(nextQuery: string) {
    changeQuery(nextQuery)
    setIsMenuDismissed(false)
    setActiveIndex(-1)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // 한글 조합 중 Enter의 중복 추가 방지
    if (event.nativeEvent.isComposing) {
      return
    }

    // 메뉴가 닫혀 있어도 Enter는 폼 제출 대신 키워드 추가
    if (event.key === 'Enter') {
      event.preventDefault()
      const activeSuggestion = isMenuOpen ? suggestions[activeIndex] : undefined
      selectKeyword(activeSuggestion ?? trimmedQuery)
      return
    }

    if (!isMenuOpen) {
      return
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        setActiveIndex((index) => (index >= directAddIndex ? 0 : index + 1))
        break
      case 'ArrowUp':
        event.preventDefault()
        setActiveIndex((index) => (index <= 0 ? directAddIndex : index - 1))
        break
      case 'Escape':
        setIsMenuDismissed(true)
        setActiveIndex(-1)
        break
    }
  }

  return {
    query,
    trimmedQuery,
    suggestions,
    activeIndex,
    isMenuOpen,
    isAtMaxCount,
    selectKeyword,
    removeKeyword,
    handleQueryChange,
    handleKeyDown,
    handleFocus: () => setIsFocused(true),
    handleBlur: () => setIsFocused(false),
  }
}

export { useKeywordInput }
