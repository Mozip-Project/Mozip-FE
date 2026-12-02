import { useController, type Control } from 'react-hook-form'
import { ImageUploadField } from '@/components/ui/ImageUploadField/imageUploadField'
import type { AccountEditValues } from '@/features/account/schemas/accountEditSchema'
import type { ImageFileRule } from '@/hooks/useImageFilePicker'

// 서버 PROFILE_IMAGE는 12-03 기준 5MB라 10MB로 올리기를 백엔드에 요청함
const PROFILE_IMAGE_FILE_RULE = {
  acceptedTypes: ['image/png', 'image/jpeg'],
  invalidTypeMessage: 'PNG, JPG 이미지만 업로드 가능해요',
  maxSizeBytes: 10 * 1024 * 1024,
  oversizedMessage: '10MB 이하의 이미지만 업로드 가능해요',
} satisfies ImageFileRule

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
        fileRule={PROFILE_IMAGE_FILE_RULE}
        label="프로필 이미지"
        title={<h2 className="text-headline1 font-semibold text-neutral">프로필</h2>}
      />
    </section>
  )
}

export { ProfileImageSection }
