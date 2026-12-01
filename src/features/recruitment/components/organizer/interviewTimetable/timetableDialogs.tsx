import RefreshIcon from '@/assets/icons/refresh.svg'
import { Button } from '@/components/ui/Button/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogSummary,
  DialogSummaryRow,
  DialogTrigger,
} from '@/components/ui/Dialog/dialog'
import type { ReactElement } from 'react'

type ConfirmTimetableDialogProps = {
  trigger: ReactElement
  title: string
  description: string
  // 면접 기간·인원 요약
  summary: string
  onConfirm: () => void
}

function ConfirmTimetableDialog({
  trigger,
  title,
  description,
  summary,
  onConfirm,
}: ConfirmTimetableDialogProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader title={title} description={description} />
        <DialogSummary>
          <DialogSummaryRow label="면접">{summary}</DialogSummaryRow>
        </DialogSummary>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">취소</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button onClick={onConfirm} data-track-target="timetable_confirm">
              확정하기
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function RegenerateTimetableDialog({ onRegenerate }: { onRegenerate: () => void }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary" size="m">
          <RefreshIcon aria-hidden />
          다시 생성하기
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader
          title="타임테이블을 다시 생성할까요?"
          description={
            <>
              직접 배정하거나 옮긴 칸, 추가한 면접관이
              <br />
              모두 사라지고 처음부터 다시 배정돼요.
            </>
          }
        />
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">취소</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button variant="critical" onClick={onRegenerate}>
              다시 생성하기
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export { ConfirmTimetableDialog, RegenerateTimetableDialog }
