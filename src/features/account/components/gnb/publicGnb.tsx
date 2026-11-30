'use client'

import { usePathname } from 'next/navigation'
import { Suspense } from 'react'
import { useMeQuery } from '@/features/account/api/queries'
import { cn } from '@/lib/utils'
import { ApplicantGnb } from './applicantGnb'
import { GuestGnb } from './guestGnb'

// 공고 상세는 모바일에서 PostingAppBar가 GNB 대신
const MOBILE_GNB_HIDDEN_PATH_PREFIX = '/postings/'

function PublicGnbFrame({ isHiddenOnMobile }: { isHiddenOnMobile: boolean }) {
  const { isSuccess } = useMeQuery()

  return (
    // contents로 GNB sticky 기준(body) 유지
    <div className={cn('contents', isHiddenOnMobile && 'max-tablet:hidden')}>
      {isSuccess ? <ApplicantGnb /> : <GuestGnb />}
    </div>
  )
}

function PublicGnbByPath() {
  const pathname = usePathname()

  return <PublicGnbFrame isHiddenOnMobile={pathname.startsWith(MOBILE_GNB_HIDDEN_PATH_PREFIX)} />
}

// TODO: 토큰 쿠키 이름·도메인 확인 후 서버에서 판단하도록 변경
function PublicGnb() {
  return (
    // 미리 렌더링 때 경로를 모르는 공개 화면은 공고 상세(동적 경로)뿐이라 fallback은 모바일 숨김
    <Suspense fallback={<PublicGnbFrame isHiddenOnMobile />}>
      <PublicGnbByPath />
    </Suspense>
  )
}

export { PublicGnb }
