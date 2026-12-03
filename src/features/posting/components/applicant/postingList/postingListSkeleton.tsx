type PostingListSkeletonProps = {
  cardCount: number
  // 호출한 쪽이 이미 기다린 뒤 보여 줄 때 CSS 지연 생략
  shouldShowImmediately?: boolean
}

function PostingListSkeleton({
  cardCount,
  shouldShowImmediately = false,
}: PostingListSkeletonProps) {
  const cardKeys = Array.from({ length: cardCount }, (_, index) => index)

  return (
    <div role="status" className="flex flex-col gap-gap-l">
      <span className="sr-only">공고 목록 불러오는 중</span>
      <div
        aria-hidden
        className={shouldShowImmediately ? undefined : 'animate-skeleton-delayed-show'}
      >
        <ul className="grid grid-cols-1 gap-gap-xl tablet:grid-cols-3">
          {cardKeys.map((key) => (
            <li key={key} className="flex flex-col">
              <span className="skeleton-bar aspect-2/1 w-full rounded-l tablet:aspect-auto tablet:h-40" />
              <div className="flex min-h-28 flex-col gap-gap-s px-0.5 py-padding-m">
                <div className="flex flex-col gap-gap-xs">
                  <span className="skeleton-bar h-4.5 w-24 rounded-full" />
                  <span className="skeleton-bar h-6.5 w-4/5 rounded-full" />
                </div>
                <div className="flex gap-gap-xs">
                  <span className="skeleton-bar h-6 w-10 rounded-xs" />
                  <span className="skeleton-bar h-6 w-10 rounded-xs" />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export { PostingListSkeleton }
