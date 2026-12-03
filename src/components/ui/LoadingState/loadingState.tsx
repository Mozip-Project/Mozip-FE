import { useId } from 'react'

// page: 화면, 큰 영역
// compact: 팝업, 패널 안
type LoadingStateSize = 'page' | 'compact'

// Lottie 원본(loading.json)의 로고 도형을 SVG로 옮김
const MARK_VIEW_BOX = '0 0 135 120'
const MARK_BODY_PATH =
  'M104 0C121.12 0 135 26.86 135 60C135 93.14 121.12 120 104 120C98.06 120 90.71 114.77 87.3 110.55C83.89 106.33 83.25 106.22 80.59 104.94L34 82.65V103.5C34 107.92 30.42 111.5 26 111.5C21.58 111.5 18 107.92 18 103.5V49.3C18 45.45 20.21 41.94 23.68 40.28L83.4 11.69C85.65 10.62 86.17 10.44 89.28 7.19C92.4 3.94 98.85 0 104 0ZM104 21.5C95.16 21.5 88 38.51 88 59.5C88 80.49 95.16 97.5 104 97.5C112.84 97.5 120 80.49 120 59.5C120 38.51 112.84 21.5 104 21.5Z'
const MARK_BAR_PATH =
  'M0 50C0 47.24 2.24 45 5 45H7C9.76 45 12 47.24 12 50V68C12 70.76 9.76 73 7 73H5C2.24 73 0 70.76 0 68V50Z'

const LOADING_STATE_SIZE = {
  page: { markWidthPx: 135, markHeightPx: 120, paddingClassName: 'py-16' },
  compact: { markWidthPx: 54, markHeightPx: 48, paddingClassName: 'py-padding-xl' },
} as const satisfies Record<
  LoadingStateSize,
  { markWidthPx: number; markHeightPx: number; paddingClassName: string }
>

type LoadingStateProps = {
  size?: LoadingStateSize
  // 화면에 보이지 않고 스크린리더로만 읽는 문구
  label?: string
}

function LoadingState({ size = 'page', label = '불러오는 중' }: LoadingStateProps) {
  const gradientId = useId()
  const { markWidthPx, markHeightPx, paddingClassName } = LOADING_STATE_SIZE[size]

  return (
    <div role="status" className={`flex items-center justify-center ${paddingClassName}`}>
      <span className="sr-only">{label}</span>
      {/* 300ms 이하 로딩에서 깜빡임 방지 */}
      <span aria-hidden className="relative block animate-skeleton-delayed-show">
        <svg
          width={markWidthPx}
          height={markHeightPx}
          viewBox={MARK_VIEW_BOX}
          fill="var(--color-gray-100)"
        >
          <path d={MARK_BODY_PATH} fillRule="evenodd" />
          <path d={MARK_BAR_PATH} />
        </svg>
        {/* 모션을 줄인 환경에서는 다 채워진 로고로 고정 */}
        <svg
          width={markWidthPx}
          height={markHeightPx}
          viewBox={MARK_VIEW_BOX}
          fill={`url(#${gradientId})`}
          className="absolute inset-0 motion-safe:animate-loading-mark-fill"
        >
          <defs>
            <linearGradient
              id={gradientId}
              gradientUnits="userSpaceOnUse"
              x1="24.94"
              y1="12.12"
              x2="110.06"
              y2="107.88"
            >
              <stop offset="0" stopColor="var(--color-green-300)" />
              <stop offset="1" stopColor="var(--color-green-500)" />
            </linearGradient>
          </defs>
          <path d={MARK_BODY_PATH} fillRule="evenodd" />
          <path d={MARK_BAR_PATH} />
        </svg>
      </span>
    </div>
  )
}

export { LoadingState }
