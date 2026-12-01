import ChevronDownIcon from '@/assets/icons/chevronDown.svg'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu/dropdownMenu'
import {
  QUESTION_TEMPLATE_IDS,
  QUESTION_TEMPLATE_LABEL,
  type QuestionTemplateId,
} from '@/features/posting/utils/postingQuestions'

const TEMPLATE_MENU_OFFSET_PX = 14

type TemplateMenuProps = {
  onSelect: (templateId: QuestionTemplateId) => void
  // 메뉴가 닫힐 때 포커스를 옮길 곳은 문항 목록을 아는 호출부가 정함
  onCloseAutoFocus: (event: Event) => void
}

function TemplateMenu({ onSelect, onCloseAutoFocus }: TemplateMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-track-target="question_template_open"
        className="flex cursor-pointer items-center gap-1.5 rounded-m px-2.5 py-padding-xs text-label2 font-semibold text-brand outline-none focus-visible:outline-2 focus-visible:outline-focus-ring focus-visible:outline-solid"
      >
        템플릿으로 추가
        <ChevronDownIcon aria-hidden className="size-4 shrink-0" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={TEMPLATE_MENU_OFFSET_PX}
        onCloseAutoFocus={onCloseAutoFocus}
        className="flex w-50 flex-col gap-gap-xxs rounded-m border-neutral-muted bg-layer-default p-padding-xs"
      >
        {QUESTION_TEMPLATE_IDS.map((templateId) => (
          <DropdownMenuItem
            key={templateId}
            onSelect={() => onSelect(templateId)}
            data-track-target="question_template_select"
          >
            {QUESTION_TEMPLATE_LABEL[templateId]}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { TemplateMenu }
