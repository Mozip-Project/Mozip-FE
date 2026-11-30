import Link from 'next/link'
import ChevronLeftIcon from '@/assets/icons/chevronLeft.svg'
import type { BackLink } from '@/components/ui/BackLink/backLink'
import type { ComponentProps } from 'react'

type PostingAppBarProps = Pick<ComponentProps<typeof BackLink>, 'href' | 'label'>

// 모바일에서 GNB·뒤로가기 링크 대신 표시, 페이지 좌우·위 여백 밖까지 채우고 노치만큼 위 여백 추가
function PostingAppBar({ href, label }: PostingAppBarProps) {
  return (
    <header className="sticky top-0 z-20 -mx-page-padding -mt-(--page-padding-top) mb-(--page-padding-top) box-content flex h-14 items-center gap-gap-s border-b border-neutral-subtle bg-layer-default px-padding-xs pt-[env(safe-area-inset-top)] tablet:hidden">
      <Link
        href={href}
        aria-label={label}
        className="flex size-12 shrink-0 items-center justify-center rounded-m text-neutral outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring focus-visible:outline-solid"
      >
        <ChevronLeftIcon aria-hidden className="size-6" />
      </Link>
      {/* 링크 이름과 같은 문구라 스크린리더 중복 방지 */}
      <p
        aria-hidden
        className="min-w-0 flex-1 truncate text-center text-headline2 font-semibold text-neutral"
      >
        {label}
      </p>
      {/* 제목 가운데 정렬용 빈 자리 */}
      <span aria-hidden className="size-12 shrink-0" />
    </header>
  )
}

export { PostingAppBar }
