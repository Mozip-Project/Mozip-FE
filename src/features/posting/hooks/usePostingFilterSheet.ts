'use client'

import { useEffect, useState } from 'react'
import { usePostingCountQuery } from '@/features/posting/api/applicant/queries'
import { usePostingListQuery } from '@/features/posting/components/applicant/postingList/postingListQueryContext'
import type { PostingFilterValues } from '@/features/posting/types'
import { toPostingsVariables } from '@/features/posting/utils/postingList'
import { getAppliedFilterValues } from '@/features/posting/utils/postingListQuery'
import { useDebounce } from '@/hooks/useDebounce'

const EMPTY_FILTER_VALUES: PostingFilterValues = {
  scopes: [],
  activityTypes: [],
  activityFields: [],
}
const COUNT_DEBOUNCE_MS = 200
const SPINNER_DELAY_MS = 300

// 모바일 필터 시트 상태, 시트에서 바꾼 조건은 apply 전까지 목록에 미적용
function usePostingFilterSheet() {
  const { query, changeQuery } = usePostingListQuery()
  const [isOpen, setIsOpen] = useState(false)
  const [draftValues, setDraftValues] = useState<PostingFilterValues>(EMPTY_FILTER_VALUES)
  const [countedValues, setCountedValues] = useState<PostingFilterValues>(EMPTY_FILTER_VALUES)
  const [isSpinnerDelayPassed, setIsSpinnerDelayPassed] = useState(false)
  const countDebounce = useDebounce(COUNT_DEBOUNCE_MS)

  const appliedFilters = getAppliedFilterValues(query)
  const appliedFilterCount =
    appliedFilters.scopes.length +
    appliedFilters.activityTypes.length +
    appliedFilters.activityFields.length

  const countVariables = isOpen
    ? { filter: toPostingsVariables({ ...query, ...countedValues }, 1).filter }
    : null
  const { data: resultCount, isFetching, isPlaceholderData } = usePostingCountQuery(countVariables)

  // 대기 중인 선택, 새 조건·최초 조회만 조회 중, 같은 조건 재조회는 제외
  const isCountPending =
    (isFetching && (isPlaceholderData || resultCount === undefined)) ||
    countedValues !== draftValues

  if (!isCountPending && isSpinnerDelayPassed) {
    setIsSpinnerDelayPassed(false)
  }

  useEffect(() => {
    if (!isCountPending) {
      return
    }

    const timer = setTimeout(() => setIsSpinnerDelayPassed(true), SPINNER_DELAY_MS)
    return () => clearTimeout(timer)
  }, [isCountPending])

  function changeOpen(nextIsOpen: boolean) {
    if (!nextIsOpen) {
      close()
      return
    }

    const { scopes, activityTypes, activityFields } = query
    const appliedValues = { scopes, activityTypes, activityFields }
    countDebounce.cancel()
    setDraftValues(appliedValues)
    setCountedValues(appliedValues)
    setIsOpen(true)
  }

  function close() {
    countDebounce.cancel()
    setIsOpen(false)
  }

  function changeDraftValues(nextValues: PostingFilterValues) {
    setDraftValues(nextValues)
    countDebounce.schedule(() => setCountedValues(nextValues))
  }

  function resetDraft() {
    changeDraftValues(EMPTY_FILTER_VALUES)
  }

  function apply() {
    changeQuery(draftValues)
    close()
  }

  return {
    isOpen,
    changeOpen,
    close,
    appliedFilterCount,
    draftValues,
    changeDraftValues,
    resetDraft,
    apply,
    resultCount,
    isSpinnerShown: isCountPending && isSpinnerDelayPassed,
  }
}

export { usePostingFilterSheet }
