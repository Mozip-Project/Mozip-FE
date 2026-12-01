'use client'

import { Button } from '@/components/ui/Button/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
} from '@/components/ui/Dialog/dialog'

type OrganizationProfileLeaveDialogProps = {
  open: boolean
  onStay: () => void
  onLeave: () => void
}

function OrganizationProfileLeaveDialog({
  open,
  onStay,
  onLeave,
}: OrganizationProfileLeaveDialogProps) {
  function handleOpenChange(isOpen: boolean) {
    if (!isOpen) {
      onStay()
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader
          title="저장하지 않은 변경사항이 있어요"
          description="지금 나가면 변경한 내용이 사라져요"
        />
        <DialogFooter>
          <Button variant="secondary" onClick={onLeave}>
            나가기
          </Button>
          <DialogClose asChild>
            <Button>계속 수정하기</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export { OrganizationProfileLeaveDialog }
