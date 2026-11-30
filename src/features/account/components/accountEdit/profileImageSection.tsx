import { useController, type Control } from 'react-hook-form'
import { ImageUploadField } from '@/components/ui/ImageUploadField/imageUploadField'
import type { AccountEditValues } from '@/features/account/schemas/accountEditSchema'

type ProfileImageSectionProps = {
  control: Control<AccountEditValues>
  // 서버에 저장된 프로필 이미지
  savedImageUrl: string | null
}

function ProfileImageSection({ control, savedImageUrl }: ProfileImageSectionProps) {
  const { field } = useController({ control, name: 'profileImage' })
  const { field: removedField } = useController({ control, name: 'isProfileImageRemoved' })

  return (
    <section>
      <ImageUploadField
        value={field.value}
        onChange={field.onChange}
        savedImageUrl={removedField.value ? null : savedImageUrl}
        onRemoveSaved={() => removedField.onChange(true)}
        label="프로필 이미지"
        title={<h2 className="text-headline1 font-semibold text-neutral">프로필</h2>}
      />
    </section>
  )
}

export { ProfileImageSection }
