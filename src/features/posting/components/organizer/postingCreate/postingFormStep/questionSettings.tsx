'use client'

import { useEffect, useRef } from 'react'
import { Controller, useWatch, type Control } from 'react-hook-form'
import EditIcon from '@/assets/icons/edit.svg'
import FilterIcon from '@/assets/icons/filter.svg'
import TextLongIcon from '@/assets/icons/textLong.svg'
import { TextField } from '@/components/ui/TextField/textField'
import { Toggle } from '@/components/ui/Toggle/toggle'
import type { PostingCreateValues } from '@/features/posting/schemas/postingCreateValues'
import {
  getQuestionIssues,
  QUESTION_MAX_LENGTH,
  type PostingQuestionType,
} from '@/features/posting/schemas/postingFormSchema'
import { toDigits } from '@/utils/number'
import { QUESTION_TYPE_META } from '../questionTypes'
import { ActivityFieldSettings } from './activityFieldSettings'
import { FileSettings } from './fileSettings'
import { NumberStepper } from './numberStepper'
import {
  getShownIssue,
  ISSUE_TARGET_ATTRIBUTE,
  SettingsSection,
  toIssueTargetProps,
  type QuestionName,
} from './settingsSection'

const REQUIRED_RULE_DESCRIPTION = {
  text: '답하지 않으면 제출할 수 없어요',
  activity: '활동을 최소 1개 이상 입력해야 제출할 수 있어요',
  file: '파일이나 링크 중 하나는 꼭 제출해야 해요',
} satisfies Record<PostingQuestionType, string>

// TODO: 최대 개수 상한 정책 확정 후 교체
const ACTIVITY_COUNT_RANGE = { min: 1, max: 10 }

type QuestionSettingsProps = {
  control: Control<PostingCreateValues>
  setIndex: number
  questionIndex: number
  type: PostingQuestionType
  shouldFocusTitle?: boolean
  shouldFocusIssue?: boolean
}

function QuestionSettings({
  control,
  setIndex,
  questionIndex,
  type,
  shouldFocusTitle = false,
  shouldFocusIssue = false,
}: QuestionSettingsProps) {
  const name: QuestionName = `questionSets.${setIndex}.questions.${questionIndex}`
  const { label, Icon } = QUESTION_TYPE_META[type]
  const asideRef = useRef<HTMLElement>(null)
  const titleInputRef = useRef<HTMLInputElement | null>(null)
  const issues = getQuestionIssues(useWatch({ control, name }))

  useEffect(() => {
    if (shouldFocusIssue) {
      asideRef.current?.querySelector<HTMLElement>(`[${ISSUE_TARGET_ATTRIBUTE}]`)?.focus()
    }
  }, [shouldFocusIssue])

  useEffect(() => {
    if (shouldFocusTitle) {
      titleInputRef.current?.focus()
    }
  }, [shouldFocusTitle])

  return (
    <aside
      ref={asideRef}
      aria-label={`Q${questionIndex + 1} 문항 설정`}
      className="flex w-100 shrink-0 flex-col gap-gap-xl rounded-xl border border-neutral-muted bg-layer-default p-padding-xl shadow-floating"
    >
      <div className="flex items-center gap-2.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-brand-weak text-brand">
          <Icon aria-hidden className="size-4.5" />
        </span>
        <div className="flex min-w-0 flex-col">
          <p className="text-caption1 font-medium text-brand">Q{questionIndex + 1}</p>
          <p className="text-body1 font-semibold text-neutral">{label}</p>
        </div>
      </div>
      <SettingsSection Icon={EditIcon} title="내용">
        <div className="flex flex-col gap-gap-l">
          <Controller
            name={`${name}.title`}
            control={control}
            render={({ field: { ref, ...field }, fieldState }) => {
              const issue = getShownIssue(issues.title, shouldFocusTitle, fieldState.isTouched)
              return (
                <TextField
                  ref={(element) => {
                    ref(element)
                    titleInputRef.current = element
                  }}
                  label="질문"
                  required
                  placeholder="질문을 입력해 주세요"
                  maxLength={QUESTION_MAX_LENGTH.title}
                  aria-invalid={issue !== undefined}
                  helper={issue}
                  {...toIssueTargetProps(issue)}
                  {...field}
                />
              )
            }}
          />
          <Controller
            name={`${name}.description`}
            control={control}
            render={({ field }) => (
              <TextField
                label="설명"
                placeholder="설명을 입력해 주세요"
                maxLength={QUESTION_MAX_LENGTH.description}
                {...field}
              />
            )}
          />
        </div>
      </SettingsSection>
      {type === 'text' && (
        <>
          <hr className="border-neutral-subtle" />
          <SettingsSection Icon={TextLongIcon} title="글자 수">
            <Controller
              name={`${name}.maxLength`}
              control={control}
              render={({ field: { onChange, ...field }, fieldState }) => {
                const issue = getShownIssue(
                  issues.maxLength,
                  shouldFocusTitle,
                  fieldState.isTouched,
                )
                return (
                  <TextField
                    label="최대 글자 수"
                    required
                    inputMode="numeric"
                    onChange={(event) => onChange(toDigits(event.target.value))}
                    aria-invalid={issue !== undefined}
                    helper={issue}
                    {...toIssueTargetProps(issue)}
                    {...field}
                  />
                )
              }}
            />
          </SettingsSection>
        </>
      )}
      {type === 'file' && (
        <FileSettings
          control={control}
          name={name}
          receiveIssue={issues.acceptsFile}
          fileTypesIssue={issues.fileTypes}
          isJustAdded={shouldFocusTitle}
        />
      )}
      {type === 'activity' && <ActivityFieldSettings control={control} name={name} />}
      <hr className="border-neutral-subtle" />
      <SettingsSection Icon={FilterIcon} title="응답 규칙">
        <div className="flex flex-col gap-gap-l">
          {type === 'activity' && (
            <Controller
              name={`${name}.maxActivityCount`}
              control={control}
              render={({ field }) => (
                <div className="flex items-center gap-gap-m">
                  <RuleText
                    label="최대 개수"
                    description="지원자가 입력할 수 있는 활동 개수를 정해요"
                  />
                  <NumberStepper
                    label="최대 개수"
                    value={field.value}
                    onValueChange={field.onChange}
                    {...ACTIVITY_COUNT_RANGE}
                  />
                </div>
              )}
            />
          )}
          <Controller
            name={`${name}.isRequired`}
            control={control}
            render={({ field }) => (
              <label className="flex cursor-pointer items-center gap-gap-m">
                <RuleText label="필수 응답" description={REQUIRED_RULE_DESCRIPTION[type]} />
                <Toggle checked={field.value} onCheckedChange={field.onChange} />
              </label>
            )}
          />
        </div>
      </SettingsSection>
    </aside>
  )
}

function RuleText({ label, description }: { label: string; description: string }) {
  return (
    <span className="flex min-w-0 flex-1 flex-col gap-gap-xxs">
      <span className="text-label1 font-semibold text-neutral">{label}</span>
      <span className="text-caption1 font-normal text-neutral-subtle">{description}</span>
    </span>
  )
}

export { QuestionSettings }
