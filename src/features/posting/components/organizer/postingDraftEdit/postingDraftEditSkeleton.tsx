function PostingDraftEditSkeleton() {
  return (
    <div role="status" aria-busy aria-label="공고 불러오는 중" className="flex flex-col gap-gap-xl">
      <div aria-hidden className="flex animate-skeleton-delayed-show flex-col gap-gap-xl">
        <div className="flex min-h-10 items-center">
          <span className="skeleton-bar h-9 w-40 rounded-full" />
          <span className="skeleton-bar ml-auto h-10 w-40 rounded-m" />
        </div>
        <span className="skeleton-bar h-6 w-160 max-w-full rounded-full" />
      </div>
      <div
        aria-hidden
        className="flex animate-skeleton-delayed-show flex-col gap-gap-xl pt-padding-l"
      >
        <span className="skeleton-bar h-7 w-28 rounded-full" />
        <span className="skeleton-bar h-13 rounded-m" />
        <span className="skeleton-bar h-30 w-60 rounded-m" />
        <span className="skeleton-bar h-60 rounded-m" />
      </div>
    </div>
  )
}

export { PostingDraftEditSkeleton }
