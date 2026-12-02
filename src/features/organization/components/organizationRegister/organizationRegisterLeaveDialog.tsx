'use client'

import { Button } from '@/components/ui/Button/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
} from '@/components/ui/Dialog/dialog'

type OrganizationRegisterLeaveDialogProps = {
  open: boolean
  onStay: () => void
  onLeave: () => void
}

// Figma 5460:114009, 등록 중 다른 메뉴·브라우저 뒤로가기로 나갈 때
function OrganizationRegisterLeaveDialog({
  open,
  onStay,
  onLeave,
}: OrganizationRegisterLeaveDialogProps) {
  function handleOpenChange(isOpen: boolean) {
    if (!isOpen) {
      onStay()
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader
          title="단체 등록을 그만둘까요?"
          description="지금 나가면 입력한 단체 정보와 인증 내역이 사라져요."
        />
        <DialogFooter>
          <Button variant="secondary" onClick={onLeave}>
            나가기
          </Button>
          <DialogClose asChild>
            <Button>계속 등록하기</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export { OrganizationRegisterLeaveDialog }
