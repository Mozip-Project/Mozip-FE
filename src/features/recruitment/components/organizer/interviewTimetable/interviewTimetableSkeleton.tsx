import RefreshIcon from '@/assets/icons/refresh.svg'
import { Button } from '@/components/ui/Button/button'
import { PageHeader } from '@/components/ui/PageHeader/pageHeader'

// Figma 불러오는 중(4312:150103)과 같은 개수·폭
const SKELETON_TABS = [
  { key: 'first', width: 'w-18' },
  { key: 'second', width: 'w-20' },
  { key: 'third', width: 'w-18' },
]
const SKELETON_CHIPS = [
  { key: 'first', width: 'w-50' },
  { key: 'second', width: 'w-55' },
  { key: 'third', width: 'w-50' },
]
const SKELETON_TRACK_KEYS = ['first', 'second']
const SKELETON_ROW_KEYS = ['1', '2', '3', '4', '5', '6', '7']

// 짧은 로딩엔 안 보이도록 늦게 표시, 스크린리더엔 불러오는 중만 알림
function InterviewTimetableSkeleton() {
  return (
    <>
      <PageHeader
        title="면접 타임테이블"
        actions={
          <Button variant="secondary" size="m" disabled>
            <RefreshIcon aria-hidden />
            다시 생성하기
          </Button>
        }
      />
      <div role="status" className="flex flex-col gap-gap-xl">
        <span className="sr-only">타임테이블을 불러오는 중</span>
        <div aria-hidden className="flex animate-skeleton-delayed-show flex-col gap-gap-xl">
          <div className="flex items-center gap-gap-s border-b border-neutral-subtle">
            <div className="flex flex-1 items-center">
              {SKELETON_TABS.map(({ key, width }) => (
                <span key={key} className="px-padding-s py-padding-m">
                  <span className={`skeleton-bar block h-4 rounded-xs ${width}`} />
                </span>
              ))}
            </div>
            <span className="skeleton-bar h-3 w-35 rounded-xs" />
          </div>
          <div className="flex flex-wrap items-center gap-x-gap-m gap-y-gap-s px-padding-m py-padding-s">
            <span className="skeleton-bar h-4 w-16 rounded-xs" />
            {SKELETON_CHIPS.map(({ key, width }) => (
              <span key={key} className={`skeleton-bar h-9.5 rounded-m ${width}`} />
            ))}
          </div>
          <div className="overflow-hidden rounded-l border border-neutral-muted bg-layer-default">
            <div className="flex items-center gap-gap-s bg-neutral-weak px-padding-m py-padding-s">
              <span className="w-14 shrink-0 text-caption1 font-medium text-neutral-subtle">
                시간
              </span>
              {SKELETON_TRACK_KEYS.map((key) => (
                <span key={key} className="flex min-w-0 flex-1">
                  <span className="skeleton-bar h-3 w-24 rounded-xs" />
                </span>
              ))}
            </div>
            {SKELETON_ROW_KEYS.map((rowKey) => (
              <div
                key={rowKey}
                className="flex items-center gap-gap-s border-t border-neutral-subtle px-padding-m py-padding-xs"
              >
                <span className="w-14 shrink-0">
                  <span className="skeleton-bar block h-3 w-9 rounded-xs" />
                </span>
                {SKELETON_TRACK_KEYS.map((trackKey) => (
                  <span key={trackKey} className="flex h-19.5 min-w-0 flex-1 items-start">
                    <span className="skeleton-bar h-14 w-full rounded-m" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

export { InterviewTimetableSkeleton }
