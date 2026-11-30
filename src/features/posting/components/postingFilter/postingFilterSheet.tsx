'use client'

import CloseIcon from '@/assets/icons/close.svg'
import FilterIcon from '@/assets/icons/filter.svg'
import SpinnerIcon from '@/assets/icons/spinner.svg'
import { Button } from '@/components/ui/Button/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/Dialog/dialog'
import { useDragToDismiss } from '@/features/posting/hooks/useDragToDismiss'
import { usePostingFilterSheet } from '@/features/posting/hooks/usePostingFilterSheet'
import { cn } from '@/lib/utils'
import { PostingFilterGroup } from './postingFilterGroup'

function PostingFilterSheet() {
  const {
    isOpen,
    changeOpen,
    close,
    appliedFilterCount,
    draftValues,
    changeDraftValues,
    resetDraft,
    apply,
    resultCount,
    isSpinnerShown,
  } = usePostingFilterSheet()
  const { targetRef: sheetRef, dragHandleProps } = useDragToDismiss<HTMLDivElement>(isOpen, close)
  const applyLabel =
    resultCount === undefined ? '결과 보기' : `${resultCount.toLocaleString('ko-KR')}건 보기`

  return (
    <Dialog open={isOpen} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <Button
          variant="secondary"
          size="s"
          aria-label={appliedFilterCount > 0 ? `필터, ${appliedFilterCount}개 적용됨` : undefined}
          className="h-9 font-medium tablet:hidden"
        >
          <FilterIcon aria-hidden />
          필터
          {appliedFilterCount > 0 && <span className="text-brand">{appliedFilterCount}</span>}
        </Button>
      </DialogTrigger>

      <DialogContent
        ref={sheetRef}
        aria-describedby={undefined}
        overlayClassName={cn(
          'justify-end overflow-hidden p-0',
          'transition-colors duration-300 starting:bg-transparent data-[state=closed]:bg-transparent motion-safe:data-[state=closed]:animate-out',
        )}
        className={cn(
          'max-h-[calc(100dvh-112px)] w-full max-w-none items-stretch gap-0 overflow-hidden rounded-none rounded-t-xl bg-layer-floating p-0',
          'transition-[translate] data-dragging:transition-none motion-reduce:transition-none',
          'duration-300 data-[state=closed]:ease-in data-[state=closed]:slide-out-to-bottom data-[state=open]:ease-out data-[state=open]:slide-in-from-bottom motion-safe:data-[state=closed]:animate-out motion-safe:data-[state=open]:animate-in',
        )}
      >
        <div {...dragHandleProps} className="shrink-0 touch-none select-none">
          <div aria-hidden className="flex justify-center pt-padding-xs">
            <span className="h-1 w-10 rounded-full bg-gray-300" />
          </div>
          <div className="flex items-center pr-padding-xs pl-padding-l">
            <DialogTitle className="min-w-0 flex-1 text-headline1 font-semibold text-neutral">
              필터
            </DialogTitle>
            <DialogClose
              aria-label="닫기"
              className="flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-s text-neutral outline-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-focus-ring focus-visible:outline-solid"
            >
              <CloseIcon aria-hidden className="size-6" />
            </DialogClose>
          </div>
        </div>

        <div className="min-h-0 flex-1 [scrollbar-width:none] overflow-y-auto px-padding-l pt-padding-s pb-padding-xl [&::-webkit-scrollbar]:hidden">
          <PostingFilterGroup values={draftValues} onValuesChange={changeDraftValues} />
        </div>

        <div className="flex shrink-0 gap-gap-s border-t border-neutral-subtle px-padding-l pt-padding-s pb-[calc(var(--spacing-padding-s)+env(safe-area-inset-bottom))]">
          <Button variant="secondary" aria-label="필터 초기화" onClick={resetDraft}>
            초기화
          </Button>

          <Button
            aria-label={isSpinnerShown ? '결과 보기, 결과 수 조회 중' : undefined}
            className="min-w-0 flex-1"
            onClick={apply}
          >
            {isSpinnerShown ? (
              <SpinnerIcon aria-hidden className="motion-safe:animate-spin" />
            ) : (
              applyLabel
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export { PostingFilterSheet }
