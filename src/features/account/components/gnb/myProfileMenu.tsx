'use client'

import { ProfileMenu } from '@/components/ui/Gnb/profileMenu'
import { useMeQuery } from '@/features/account/api/queries'
import { useLogout } from '@/features/auth/hooks/useLogout'
import type { ComponentProps } from 'react'

type WithoutAccountProps<Props> = Props extends unknown
  ? Omit<Props, 'name' | 'profileImageUrl' | 'onLogout'>
  : never
type MyProfileMenuProps = WithoutAccountProps<ComponentProps<typeof ProfileMenu>>

// 조회 전에는 이름 자리를 비워 둠
function MyProfileMenu(props: MyProfileMenuProps) {
  const { data: me } = useMeQuery()
  const { logout } = useLogout()

  return (
    <ProfileMenu
      {...props}
      name={me?.name ?? ''}
      profileImageUrl={me?.profileImageUrl}
      onLogout={logout}
    />
  )
}

export { MyProfileMenu }
