'use client'

import RefreshIcon from '@/assets/icons/refresh.svg'
import UserMinusIcon from '@/assets/icons/userMinus.svg'
import { ActionMenu } from '@/components/ui/ActionMenu/actionMenu'
import { DropdownMenuItem } from '@/components/ui/DropdownMenu/dropdownMenu'
import type { MemberRole } from '@/features/organization/types'
import { COMING_SOON_TOAST, useToast } from '@/providers/toastProvider'
import type { FC, SVGProps } from 'react'

const ROLE_ACTION = {
  owner: { label: '대표자 변경', icon: RefreshIcon },
  member: { label: '운영진 내보내기', icon: UserMinusIcon },
} satisfies Record<MemberRole, { label: string; icon: FC<SVGProps<SVGSVGElement>> }>

type MemberActionMenuProps = {
  memberName: string
  role: MemberRole
}

function MemberActionMenu({ memberName, role }: MemberActionMenuProps) {
  const { showToast } = useToast()
  const { label, icon: ActionIcon } = ROLE_ACTION[role]

  return (
    <ActionMenu label={`${memberName} 관리 메뉴`}>
      {/* TODO: MVP 범위 밖, 대표자 변경(requestRepresentativeTransfer)·운영진 내보내기(removeMember)는 추후 연결 */}
      <DropdownMenuItem onSelect={() => showToast(COMING_SOON_TOAST)}>
        <ActionIcon aria-hidden />
        {label}
      </DropdownMenuItem>
    </ActionMenu>
  )
}

export { MemberActionMenu }
