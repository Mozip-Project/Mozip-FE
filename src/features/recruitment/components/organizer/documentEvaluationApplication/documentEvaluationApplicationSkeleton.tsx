const CARD_CLASS =
  'flex flex-col gap-gap-l rounded-l border border-neutral-muted bg-layer-default p-padding-xl'

const SKELETON_QUESTION_KEYS = ['first', 'second']

// 지원자 정보 카드와 답변 카드 두 개 자리, 짧은 로딩엔 안 보이도록 늦게 표시
function DocumentEvaluationApplicationSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">지원서를 불러오는 중</span>
      <div aria-hidden className="flex animate-skeleton-delayed-show flex-col gap-gap-l">
        <div className={CARD_CLASS}>
          <div className="flex items-center gap-gap-m">
            <span className="skeleton-bar size-12 rounded-full" />
            <span className="skeleton-bar h-6 w-40 rounded-full" />
          </div>
          <span className="skeleton-bar h-4 w-64 rounded-full" />
        </div>
        {SKELETON_QUESTION_KEYS.map((key) => (
          <div key={key} className={CARD_CLASS}>
            <span className="skeleton-bar h-6 w-3/4 rounded-full" />
            <span className="skeleton-bar h-32 w-full rounded-m" />
          </div>
        ))}
      </div>
    </div>
  )
}

export { DocumentEvaluationApplicationSkeleton }
