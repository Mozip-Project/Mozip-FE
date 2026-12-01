'use client'

import { useState } from 'react'
import stickerOrganizerNew from '@/assets/images/stickerOrganizerNew.svg'
import stickerOrganizerTakeover from '@/assets/images/stickerOrganizerTakeover.svg'
import {
  StartOptionCardButton,
  StartOptionCardLink,
} from '@/components/ui/StartOptionCard/startOptionCard'
import { ORGANIZATION_NEW_PATH } from '@/features/organization/routes'
import { COMING_SOON_TOAST, useToast } from '@/providers/toastProvider'

function OrganizationStart() {
  const { showToast } = useToast()
  // 이동 중 다른 카드까지 중복으로 누르지 않도록 막음
  const [isNavigating, setIsNavigating] = useState(false)

  return (
    <section className="mx-auto flex w-full max-w-form flex-col gap-gap-xl">
      <div className="flex flex-col gap-gap-s">
        <h1 className="text-title3 font-bold text-neutral">어떻게 시작할까요?</h1>
        <p className="text-body2 text-neutral-muted">
          새 단체를 등록하거나, 기존 단체의 대표자 권한을 이어받을 수 있어요.
        </p>
      </div>
      <div className="flex gap-gap-m">
        <StartOptionCardLink
          href={ORGANIZATION_NEW_PATH}
          title="새 단체 등록"
          description="정보 입력 · 인증 후 심사"
          sticker={stickerOrganizerNew}
          isDisabled={isNavigating}
          isPending={isNavigating}
          onNavigate={() => setIsNavigating(true)}
        />
        {/* MVP 범위 밖이라 인수 흐름 대신 준비 중 안내 */}
        <StartOptionCardButton
          title="기존 단체 대표자로 인수"
          description="현재 대표자 승인 후 인수"
          sticker={stickerOrganizerTakeover}
          isDisabled={isNavigating}
          onClick={() => showToast(COMING_SOON_TOAST)}
        />
      </div>
    </section>
  )
}

export { OrganizationStart }
