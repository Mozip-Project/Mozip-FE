import Image, { type StaticImageData } from 'next/image'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import type { Route } from 'next'

type RoleStartCardProps = {
  href: Route
  title: string
  description: string
  sticker: StaticImageData
  isDisabled: boolean
  isPending: boolean
  onNavigate: () => void
}

// 누르면 바로 해당 모드로 이동하는 시작 카드
function RoleStartCard({
  href,
  title,
  description,
  sticker,
  isDisabled,
  isPending,
  onNavigate,
}: RoleStartCardProps) {
  return (
    <Link
      href={href}
      // 같은 탭 이동에서만 실행, 새 탭 열기는 잠그지 않고 이동 중이면 키보드 실행도 취소
      onNavigate={(event) => {
        if (isDisabled) {
          event.preventDefault()
          return
        }
        onNavigate()
      }}
      aria-disabled={isDisabled}
      // 이동하는 동안 누른 카드의 눌림 모양 유지
      data-pending={isPending || undefined}
      className={cn(
        'group flex min-w-0 flex-1 flex-col overflow-hidden rounded-l border border-neutral-subtle bg-layer-default',
        'hover:border-neutral-muted focus-visible:border-neutral-muted active:border-brand-solid data-pending:border-brand-solid',
        'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring focus-visible:outline-solid',
        isDisabled && 'pointer-events-none',
      )}
    >
      <div className="relative h-39 bg-neutral-weak group-hover:bg-brand-weak group-focus-visible:bg-brand-weak group-active:bg-brand-weak-pressed group-data-pending:bg-brand-weak-pressed">
        {/* Figma 스티커 120 상자 기준, 원본 SVG가 테두리만큼 왼쪽으로 넓어 그 위치 그대로 배치 */}
        <div className="absolute top-1/2 left-1/2 size-30 -translate-1/2">
          <Image
            src={sticker}
            alt=""
            className="absolute top-[11.43px] left-[8.68px] h-24 w-auto"
          />
        </div>
      </div>
      <div className="flex flex-col gap-gap-xs p-padding-l">
        <span className="text-headline1 font-bold text-neutral">{title}</span>
        <span className="text-label1 font-normal text-neutral-subtle">{description}</span>
      </div>
    </Link>
  )
}

export { RoleStartCard }
