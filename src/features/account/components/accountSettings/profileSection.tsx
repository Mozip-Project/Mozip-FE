import Link from 'next/link'
import ChevronRightIcon from '@/assets/icons/chevronRight.svg'
import { Avatar } from '@/components/ui/Avatar/avatar'
import type { Route } from 'next'

type ProfileSectionProps = {
  name: string
  maskedPhone: string
  profileImageUrl: string | null
  editHref: Route
}

function ProfileSection({ name, maskedPhone, profileImageUrl, editHref }: ProfileSectionProps) {
  return (
    <section className="flex flex-col gap-gap-l py-padding-m">
      <h2 className="text-headline1 font-semibold text-neutral">프로필</h2>
      <Link
        href={editHref}
        aria-label="정보 수정"
        className="flex items-center justify-between gap-gap-l"
      >
        <div className="flex min-w-0 items-center gap-gap-l">
          <Avatar size={72} src={profileImageUrl} />
          <div className="flex min-w-0 flex-col gap-gap-xxs break-words text-neutral">
            <p className="text-headline2 font-semibold">{name}</p>
            <p className="text-body2">{maskedPhone}</p>
          </div>
        </div>
        <ChevronRightIcon aria-hidden className="size-8" />
      </Link>
    </section>
  )
}

export { ProfileSection }
