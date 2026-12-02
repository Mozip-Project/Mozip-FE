'use client'

import { Button } from '@/components/ui/Button/button'
import { ErrorState } from '@/components/ui/ErrorState/errorState'
import { useMyAccountQuery } from '@/features/account/api/queries'
import { AccountSettingsSkeleton } from '@/features/account/components/accountSettings/accountSettingsSkeleton'
import { MY_PAGE_PATHS, type MyPageMode } from '@/features/account/routes'
import { toAccountSettings } from '@/features/account/utils/accountSettings'
import { useLogout } from '@/features/auth/hooks/useLogout'
import { OrganizationSection } from './organizationSection'
import { ProfileSection } from './profileSection'
import { SchoolVerificationSection } from './schoolVerificationSection'
import { WithdrawalDialog } from './withdrawalDialog'

type AccountSettingsContentProps = {
  mode: MyPageMode
}

function AccountSettingsSections({ mode }: AccountSettingsContentProps) {
  const accountQuery = useMyAccountQuery()

  if (accountQuery.data) {
    const { profile, schoolVerification, organizations } = toAccountSettings(accountQuery.data)

    return (
      <>
        <ProfileSection
          name={profile.name}
          maskedPhone={profile.maskedPhone}
          profileImageUrl={profile.profileImageUrl}
          editHref={MY_PAGE_PATHS[mode].accountEdit}
        />
        <hr className="border-neutral-subtle" />

        <SchoolVerificationSection
          schoolName={schoolVerification.schoolName}
          email={schoolVerification.email}
        />

        {organizations.length > 0 && (
          <>
            <hr className="border-neutral-subtle" />
            <OrganizationSection organizations={organizations} />
          </>
        )}
      </>
    )
  }
  if (accountQuery.isError) {
    return <ErrorState kind="temporary" homeHref={MY_PAGE_PATHS[mode].home} />
  }
  return <AccountSettingsSkeleton />
}

// 조회에 실패해도 로그아웃·탈퇴는 쓸 수 있도록 버튼은 항상 표시
function AccountSettingsContent({ mode }: AccountSettingsContentProps) {
  const { logout, isLoggingOut } = useLogout()

  return (
    <div className="flex flex-col gap-gap-l">
      <AccountSettingsSections mode={mode} />
      <div className="flex justify-end gap-gap-s">
        <Button variant="secondary" size="m" disabled={isLoggingOut} onClick={logout}>
          로그아웃
        </Button>
        <WithdrawalDialog />
      </div>
    </div>
  )
}

export { AccountSettingsContent }
