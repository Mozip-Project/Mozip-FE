'use client'

import { useState } from 'react'
import stickerApplicant from '@/assets/images/stickerApplicant.svg'
import stickerOrganizer from '@/assets/images/stickerOrganizer.svg'
import { useMeQuery } from '@/features/account/api/queries'
import { RoleStartCard } from './roleStartCard'
import type { Route } from 'next'

const APPLICANT_HOME_PATH = '/' satisfies Route
const ORGANIZER_HOME_PATH = '/manage' satisfies Route

// TODO: 시작 모드 저장·운영진 시작(단체 없을 때) 흐름은 별도 이슈에서 정함
function SignupWelcome() {
  const { data: me } = useMeQuery()
  // 이동 중 다른 카드까지 중복으로 누르지 않도록 막음
  const [isNavigating, setIsNavigating] = useState(false)
  const title = me ? `가입을 환영해요, ${me.name}님!` : '가입을 환영해요!'

  return (
    <section className="mx-auto flex w-full max-w-form flex-col gap-gap-xl">
      <div className="flex flex-col gap-gap-s">
        <h1 className="text-title3 font-bold text-neutral">{title}</h1>
        <p className="text-body2 text-neutral-muted">
          어떻게 시작할까요? 모드는 오른쪽 위 프로필 메뉴에서 언제든 바꿀 수 있어요.
        </p>
      </div>
      <div className="flex gap-gap-m">
        <RoleStartCard
          href={APPLICANT_HOME_PATH}
          title="지원자로 시작"
          description="공고 탐색 · 지원 · 결과 확인"
          sticker={stickerApplicant}
          isDisabled={isNavigating}
          onNavigate={() => setIsNavigating(true)}
        />
        <RoleStartCard
          href={ORGANIZER_HOME_PATH}
          title="운영진으로 시작"
          description="단체 등록 · 모집 · 지원자 관리"
          sticker={stickerOrganizer}
          isDisabled={isNavigating}
          onNavigate={() => setIsNavigating(true)}
        />
      </div>
    </section>
  )
}

export { SignupWelcome }
