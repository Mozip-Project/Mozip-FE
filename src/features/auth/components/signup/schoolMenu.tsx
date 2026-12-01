import { MENU_ITEM_BASE_CLASS } from '@/components/ui/DropdownMenu/dropdownMenu'
import type { SelectedSchool } from '@/features/auth/types'
import { cn } from '@/lib/utils'
import type { ReactNode } from 'react'

type SchoolMenuProps = {
  id: string
  schools: readonly SelectedSchool[]
  // 검색 결과가 없을 때만 안내와 직접 입력 항목 하나
  canEnterManually: boolean
  query: string
  activeIndex: number
  getOptionId: (index: number) => string
  onSelect: (school: SelectedSchool) => void
  onSelectManual: () => void
}

function SchoolMenu({
  id,
  schools,
  canEnterManually,
  query,
  activeIndex,
  getOptionId,
  onSelect,
  onSelectManual,
}: SchoolMenuProps) {
  return (
    <ul
      id={id}
      role="listbox"
      aria-label="학교 검색 결과"
      className={cn(
        'absolute inset-x-0 top-full z-10 mt-1 flex flex-col rounded-l border border-neutral-subtle bg-layer-floating p-padding-xs shadow-floating',
        canEnterManually ? 'gap-gap-xs' : 'gap-gap-xxs',
      )}
    >
      {canEnterManually ? (
        <>
          <li
            role="presentation"
            className="px-padding-s pt-padding-xs pb-padding-xxs text-label2 font-normal text-neutral-subtle"
          >
            검색 결과가 없어요
          </li>
          <SchoolOption id={getOptionId(0)} isActive={activeIndex === 0} onSelect={onSelectManual}>
            &apos;{query}&apos; 직접 입력하기
          </SchoolOption>
        </>
      ) : (
        schools.map((school, index) => (
          <SchoolOption
            key={school.id ?? school.name}
            id={getOptionId(index)}
            isActive={index === activeIndex}
            onSelect={() => onSelect(school)}
          >
            {school.name}
          </SchoolOption>
        ))
      )}
    </ul>
  )
}

type SchoolOptionProps = {
  id: string
  isActive: boolean
  onSelect: () => void
  children: ReactNode
}

function SchoolOption({ id, isActive, onSelect, children }: SchoolOptionProps) {
  return (
    <li
      id={id}
      role="option"
      aria-selected={isActive}
      // 클릭 중 input blur로 목록이 닫히지 않게 유지
      onMouseDown={(event) => event.preventDefault()}
      onClick={onSelect}
      className={cn(
        MENU_ITEM_BASE_CLASS,
        'min-w-0 hover:bg-neutral-weak aria-selected:bg-neutral-weak',
      )}
    >
      <span className="truncate">{children}</span>
    </li>
  )
}

export { SchoolMenu }
