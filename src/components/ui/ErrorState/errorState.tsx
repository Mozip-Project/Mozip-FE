import Image from 'next/image'
import Link from 'next/link'
import errorImage from '@/assets/images/error.png'
import { Button } from '@/components/ui/Button/button'
import { cn } from '@/lib/utils'
import type { Route } from 'next'

type ErrorStateKind = 'notFound' | 'temporary'
// page: 화면, 큰 영역
// compact: 팝업, 패널 안
type ErrorStateSize = 'page' | 'compact'

const ERROR_STATE_TITLE = {
  notFound: '정보를 불러올 수 없습니다',
  temporary: '일시적인 오류가 발생했습니다',
} satisfies Record<ErrorStateKind, string>

const ERROR_STATE_SIZE = {
  page: { imageSizePx: 150, titleClassName: 'text-heading2', buttonSize: 'm' },
  compact: { imageSizePx: 80, titleClassName: 'text-body1', buttonSize: 's' },
} as const satisfies Record<
  ErrorStateSize,
  { imageSizePx: number; titleClassName: string; buttonSize: 'm' | 's' }
>

// 화면을 떠나는 홈 이동 또는 자리에서 다시 조회 중 하나
type ErrorStateAction =
  { homeHref: Route; onRetry?: never } | { onRetry: () => void; homeHref?: never }

type ErrorStateProps = ErrorStateAction & {
  // notFound: 없는 주소·대상, temporary: 그 외 조회 실패
  kind: ErrorStateKind
  size?: ErrorStateSize
  className?: string
}

function ErrorState({ kind, size = 'page', homeHref, onRetry, className }: ErrorStateProps) {
  const { imageSizePx, titleClassName, buttonSize } = ERROR_STATE_SIZE[size]

  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center text-center',
        size === 'page' ? 'py-16' : 'py-padding-xl',
        className,
      )}
    >
      <Image src={errorImage} alt="" width={imageSizePx} height={imageSizePx} />
      <div className="flex flex-col items-center gap-gap-m break-keep">
        <p className={cn('font-semibold text-neutral-muted', titleClassName)}>
          {ERROR_STATE_TITLE[kind]}
        </p>
        {homeHref ? (
          <Button asChild variant="secondary" size={buttonSize}>
            <Link href={homeHref}>홈으로 돌아가기</Link>
          </Button>
        ) : (
          <Button variant="secondary" size={buttonSize} onClick={onRetry}>
            다시 시도
          </Button>
        )}
      </div>
    </div>
  )
}

export { ErrorState }
export type { ErrorStateKind }
