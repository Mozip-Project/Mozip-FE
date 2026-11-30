'use client'

import { ProfileMenu } from '@/components/ui/Gnb/profileMenu'
import { useMeQuery } from '@/features/account/api/queries'
import { useLogout } from '@/features/account/hooks/useLogout'
import type { ComponentProps } from 'react'

type WithoutAccountProps<Props> = Props extends unknown ? Omit<Props, 'name' | 'onLogout'> : never
type MyProfileMenuProps = WithoutAccountProps<ComponentProps<typeof ProfileMenu>>

// 조회 전에는 이름 자리를 비워 둠
function MyProfileMenu(props: MyProfileMenuProps) {
  const { data: me } = useMeQuery()
  const { logout } = useLogout()

  return <ProfileMenu {...props} name={me?.name ?? ''} onLogout={logout} />
}

export { MyProfileMenu }
