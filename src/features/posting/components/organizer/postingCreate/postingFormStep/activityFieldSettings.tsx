import { Controller } from 'react-hook-form'
import ListIcon from '@/assets/icons/list.svg'
import { Checkbox } from '@/components/ui/Checkbox/checkbox'
import { ACTIVITY_FIELDS } from '@/features/posting/schemas/postingFormSchema'
import { toggleInOrder } from '@/utils/toggleInOrder'
import { ACTIVITY_FIELD_LABEL } from '../questionTypes'
import {
  OPTION_ROW_CLASS,
  SettingsSection,
  type QuestionSettingsGroupProps,
} from './settingsSection'

function ActivityFieldSettings({ control, name }: QuestionSettingsGroupProps) {
  return (
    <>
      <hr className="border-neutral-subtle" />
      <SettingsSection Icon={ListIcon} title="입력 항목">
        <Controller
          name={`${name}.activityFields`}
          control={control}
          render={({ field }) => (
            <div className="flex flex-col overflow-hidden rounded-[10px] border border-neutral-muted">
              <div className={OPTION_ROW_CLASS}>
                <Checkbox checked disabled>
                  활동명
                </Checkbox>
              </div>
              {ACTIVITY_FIELDS.map((activityField) => (
                <div key={activityField} className={OPTION_ROW_CLASS}>
                  <Checkbox
                    checked={field.value.includes(activityField)}
                    onCheckedChange={(checked) =>
                      field.onChange(
                        toggleInOrder(
                          ACTIVITY_FIELDS,
                          field.value,
                          activityField,
                          checked === true,
                        ),
                      )
                    }
                  >
                    {ACTIVITY_FIELD_LABEL[activityField]}
                  </Checkbox>
                </div>
              ))}
            </div>
          )}
        />
      </SettingsSection>
    </>
  )
}

export { ActivityFieldSettings }
