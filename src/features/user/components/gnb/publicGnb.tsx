'use client'

import { usePathname } from 'next/navigation'
import { useMeQuery } from '@/features/user/api/queries'
import { cn } from '@/lib/utils'
import { ApplicantGnb } from './applicantGnb'
import { GuestGnb } from './guestGnb'

// 공고 상세는 모바일에서 PostingAppBar가 GNB 대신
const MOBILE_GNB_HIDDEN_PATH_PREFIX = '/postings/'

// TODO: 토큰 쿠키 이름·도메인 확인 후 서버에서 판단하도록 변경
function PublicGnb() {
  const { isSuccess } = useMeQuery()
  const pathname = usePathname()
  const isHiddenOnMobile = pathname.startsWith(MOBILE_GNB_HIDDEN_PATH_PREFIX)

  return (
    // contents로 GNB sticky 기준(body) 유지
    <div className={cn('contents', isHiddenOnMobile && 'max-tablet:hidden')}>
      {isSuccess ? <ApplicantGnb /> : <GuestGnb />}
    </div>
  )
}

export { PublicGnb }
