'use client'

import { useEffect, type ReactNode } from 'react'

type PostingBottomCtaProps = {
  children: ReactNode
}

// 모바일 화면 아래 항상 고정, 페이지 좌우·아래 여백 밖까지 채우고 아이폰 홈 표시줄만큼 아래 여백 추가
function PostingBottomCta({ children }: PostingBottomCtaProps) {
  // 떠 있는 동안 body에 표시(토스트 위치 기준), 이전 화면으로 숨으면 cleanup으로 해제
  useEffect(() => {
    document.body.dataset.bottomCta = ''

    return () => {
      delete document.body.dataset.bottomCta
    }
  }, [])

  return (
    <div className="sticky bottom-0 z-10 -mx-page-padding mt-padding-xxl -mb-(--page-padding-bottom) flex border-t border-neutral-subtle bg-layer-default px-padding-l pt-padding-s pb-[calc(var(--spacing-padding-s)+env(safe-area-inset-bottom))] tablet:hidden">
      {children}
    </div>
  )
}

export { PostingBottomCta }
