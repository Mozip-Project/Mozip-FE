'use client'

import { Button } from '@/components/ui/Button/button'
import { PageHeader } from '@/components/ui/PageHeader/pageHeader'
import { COMING_SOON_TOAST, useToast } from '@/providers/toastProvider'

type OrganizationMembersHeaderProps = {
  // undefined는 목록을 불러오는 중
  memberCount?: number
}

function OrganizationMembersHeader({ memberCount }: OrganizationMembersHeaderProps) {
  const { showToast } = useToast()
  const title = memberCount === undefined ? '운영진' : `운영진 ${memberCount}명`

  return (
    <PageHeader
      title={title}
      // TODO: MVP 범위 밖, 운영진 초대(inviteMember·createInviteLink)는 추후 연결
      actions={
        <Button size="m" onClick={() => showToast(COMING_SOON_TOAST)}>
          운영진 초대하기
        </Button>
      }
    />
  )
}

export { OrganizationMembersHeader }
