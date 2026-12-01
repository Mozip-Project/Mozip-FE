'use client'

import { useId } from 'react'
import { RemovableChip } from '@/components/ui/Chip/removableChip'
import { useKeywordInput } from '@/features/organization/hooks/useKeywordInput'
import { KEYWORD_MAX_COUNT } from '@/features/organization/schemas/organizationProfileSchema'
import { cn } from '@/lib/utils'
import { KeywordMenu } from './keywordMenu'

type KeywordFieldProps = {
  value: string[]
  onChange: (keywords: string[]) => void
}

function KeywordField({ value: keywords, onChange }: KeywordFieldProps) {
  const inputId = useId()
  const listboxId = useId()
  const maxHelperId = useId()
  const {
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
    handleFocus,
    handleBlur,
  } = useKeywordInput({ keywords, onChange })
  const getOptionId = (index: number) => `${listboxId}-${index}`

  return (
    <div className="flex flex-col gap-gap-s">
      <label htmlFor={inputId} className="flex w-fit gap-gap-xs text-label1 font-semibold">
        <span className="text-neutral">검색 키워드 (최대 {KEYWORD_MAX_COUNT}개)</span>
        <span aria-hidden className="text-critical">
          *
        </span>
      </label>
      <div
        className={cn(
          'flex flex-wrap items-center gap-x-gap-s gap-y-gap-xs rounded-m border border-neutral-weak bg-layer-default px-padding-m',
          'transition-colors focus-within:border-neutral-solid motion-reduce:transition-none',
          keywords.length > 0 ? 'min-h-13 py-padding-xs' : 'h-12',
        )}
      >
        {keywords.map((keyword) => (
          <RemovableChip
            key={keyword}
            removeLabel={`${keyword} 삭제`}
            onRemove={() => removeKeyword(keyword)}
          >
            {keyword}
          </RemovableChip>
        ))}
        <input
          id={inputId}
          role="combobox"
          aria-expanded={isMenuOpen}
          aria-controls={isMenuOpen ? listboxId : undefined}
          aria-autocomplete="list"
          aria-activedescendant={
            isMenuOpen && activeIndex >= 0 ? getOptionId(activeIndex) : undefined
          }
          aria-required
          aria-describedby={isAtMaxCount ? maxHelperId : undefined}
          value={query}
          placeholder={
            keywords.length > 0 ? undefined : '키워드 입력 후 Enter를 눌러 추가해 주세요'
          }
          onChange={(event) => handleQueryChange(event.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          onBlur={handleBlur}
          className="h-5.5 w-0 min-w-12 flex-1 bg-transparent text-body2 text-neutral outline-none placeholder:text-placeholder"
        />
      </div>
      {isAtMaxCount && (
        <p id={maxHelperId} className="text-label2 font-normal text-critical">
          키워드는 최대 {KEYWORD_MAX_COUNT}개까지 등록 가능해요
        </p>
      )}
      {isMenuOpen && (
        <KeywordMenu
          id={listboxId}
          suggestions={suggestions}
          query={trimmedQuery}
          activeIndex={activeIndex}
          getOptionId={getOptionId}
          onSelect={selectKeyword}
        />
      )}
    </div>
  )
}

export { KeywordField }
