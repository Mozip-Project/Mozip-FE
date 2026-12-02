import { useId } from 'react'
import { Controller, useWatch } from 'react-hook-form'
import FileTextIcon from '@/assets/icons/fileText.svg'
import UploadIcon from '@/assets/icons/upload.svg'
import { Checkbox } from '@/components/ui/Checkbox/checkbox'
import { Chip } from '@/components/ui/Chip/chip'
import { FILE_TYPES } from '@/features/posting/schemas/postingFormSchema'
import { cn } from '@/lib/utils'
import { toggleInOrder } from '@/utils/toggleInOrder'
import { FILE_TYPE_LABEL } from '../questionTypes'
import {
  getShownIssue,
  OPTION_ROW_CLASS,
  SettingsSection,
  toIssueTargetProps,
  type QuestionSettingsGroupProps,
} from './settingsSection'

const RECEIVE_OPTIONS = [
  { field: 'acceptsFile', label: '파일 업로드', example: 'PDF/ 이미지 등' },
  { field: 'acceptsLink', label: 'URL 링크', example: '노션/ Github 등' },
] as const

const ISSUE_TEXT_CLASS = 'text-label2 font-normal text-critical'
const GROUP_FOCUS_CLASS =
  'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring focus-visible:outline-solid'

type FileSettingsProps = QuestionSettingsGroupProps & {
  receiveIssue: string | undefined
  fileTypesIssue: string | undefined
  isJustAdded: boolean
}

function FileSettings({
  control,
  name,
  receiveIssue,
  fileTypesIssue,
  isJustAdded,
}: FileSettingsProps) {
  const receiveIssueId = useId()
  const fileTypesIssueId = useId()
  // 파일을 받을 때만 허용 형식 하나 이상 필수
  const acceptsFile = useWatch({ control, name: `${name}.acceptsFile` })

  return (
    <>
      <hr className="border-neutral-subtle" />
      <SettingsSection Icon={UploadIcon} title="받는 방식" isRequired>
        <div
          role="group"
          aria-label="받는 방식"
          aria-describedby={receiveIssue ? receiveIssueId : undefined}
          tabIndex={-1}
          {...toIssueTargetProps(receiveIssue)}
          className={cn(
            'flex flex-col overflow-hidden rounded-[10px] border border-neutral-muted',
            GROUP_FOCUS_CLASS,
          )}
        >
          {RECEIVE_OPTIONS.map(({ field: optionField, label, example }) => (
            <Controller
              key={optionField}
              name={`${name}.${optionField}`}
              control={control}
              render={({ field }) => (
                <div className={OPTION_ROW_CLASS}>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={(checked) => field.onChange(checked === true)}
                  >
                    {label}
                  </Checkbox>
                  <span className="shrink-0 text-caption1 font-normal text-neutral-subtle">
                    {example}
                  </span>
                </div>
              )}
            />
          ))}
        </div>
        {receiveIssue && (
          <p id={receiveIssueId} className={ISSUE_TEXT_CLASS}>
            {receiveIssue}
          </p>
        )}
      </SettingsSection>
      <hr className="border-neutral-subtle" />
      <SettingsSection Icon={FileTextIcon} title="허용 파일 방식" isRequired={acceptsFile}>
        <Controller
          name={`${name}.fileTypes`}
          control={control}
          render={({ field, fieldState }) => {
            const issue = getShownIssue(fileTypesIssue, isJustAdded, fieldState.isTouched)
            return (
              <>
                {/* 칩에서 포커스가 벗어나면 건드린 것으로 기록 */}
                <div
                  role="group"
                  aria-label="허용 파일 방식"
                  aria-describedby={issue ? fileTypesIssueId : undefined}
                  tabIndex={-1}
                  {...toIssueTargetProps(issue)}
                  onBlur={field.onBlur}
                  className={cn('flex flex-wrap gap-1.5 rounded-s', GROUP_FOCUS_CLASS)}
                >
                  {FILE_TYPES.map((fileType) => (
                    <Chip
                      key={fileType}
                      pressed={field.value.includes(fileType)}
                      onPressedChange={(isPressed) =>
                        field.onChange(toggleInOrder(FILE_TYPES, field.value, fileType, isPressed))
                      }
                    >
                      {FILE_TYPE_LABEL[fileType]}
                    </Chip>
                  ))}
                </div>
                {issue && (
                  <p id={fileTypesIssueId} className={ISSUE_TEXT_CLASS}>
                    {issue}
                  </p>
                )}
              </>
            )
          }}
        />
      </SettingsSection>
    </>
  )
}

export { FileSettings }
