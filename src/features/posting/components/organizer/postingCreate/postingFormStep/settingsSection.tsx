import type { PostingCreateValues } from '@/features/posting/schemas/postingCreateValues'
import type { ComponentType, ReactNode, SVGProps } from 'react'
import type { Control } from 'react-hook-form'

type QuestionName = `questionSets.${number}.questions.${number}`

type QuestionSettingsGroupProps = {
  control: Control<PostingCreateValues>
  name: QuestionName
}

const OPTION_ROW_CLASS =
  'flex items-center justify-between gap-gap-s border-t border-neutral-subtle p-padding-s first:border-t-0'

const ISSUE_TARGET_ATTRIBUTE = 'data-question-issue'

function toIssueTargetProps(issue: string | undefined) {
  return issue ? { [ISSUE_TARGET_ATTRIBUTE]: '' } : {}
}

// 방금 추가한 문항은 칸을 벗어난 뒤부터 안내
function getShownIssue(issue: string | undefined, isJustAdded: boolean, isTouched: boolean) {
  return isJustAdded && !isTouched ? undefined : issue
}

type SettingsSectionProps = {
  Icon: ComponentType<SVGProps<SVGSVGElement>>
  title: string
  isRequired?: boolean
  children: ReactNode
}

function SettingsSection({ Icon, title, isRequired = false, children }: SettingsSectionProps) {
  return (
    <section className="flex flex-col gap-gap-m">
      <h3 className="flex items-center gap-gap-xs text-caption1 font-medium text-neutral-subtle">
        <Icon aria-hidden className="size-3.5 shrink-0" />
        {title}
        {isRequired && (
          <>
            {' '}
            <span className="sr-only">필수</span>
            <span aria-hidden className="text-critical">
              *
            </span>
          </>
        )}
      </h3>
      {children}
    </section>
  )
}

export {
  getShownIssue,
  ISSUE_TARGET_ATTRIBUTE,
  OPTION_ROW_CLASS,
  SettingsSection,
  toIssueTargetProps,
}
export type { QuestionName, QuestionSettingsGroupProps }
