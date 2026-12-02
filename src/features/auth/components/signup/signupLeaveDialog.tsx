'use client'

import { Button } from '@/components/ui/Button/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
} from '@/components/ui/Dialog/dialog'

type SignupLeaveDialogProps = {
  open: boolean
  onStay: () => void
  onLeave: () => void
}

// Figma 5460:113985, 가입 중 GNB 로고·로그인·브라우저 뒤로가기로 나갈 때
function SignupLeaveDialog({ open, onStay, onLeave }: SignupLeaveDialogProps) {
  function handleOpenChange(isOpen: boolean) {
    if (!isOpen) {
      onStay()
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader
          title="회원가입을 그만둘까요?"
          description="지금 나가면 입력한 정보가 저장되지 않아 처음부터 다시 가입해야 해요."
        />
        <DialogFooter>
          <Button variant="secondary" onClick={onLeave}>
            나가기
          </Button>
          <DialogClose asChild>
            <Button>계속 가입하기</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export { SignupLeaveDialog }
