'use client'

import { useRouter } from 'next/navigation'
import { useRef } from 'react'
import { Button } from '@/components/ui/Button/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
} from '@/components/ui/Dialog/dialog'
import { useLeaveConfirm } from '@/hooks/useLeaveConfirm'
import type { Route } from 'next'

type LeaveConfirmDialogProps = {
  // 저장하지 않은 변경이 있으면 앱 안 링크로 나갈 때 확인
  shouldConfirm: boolean
  title?: string
  description?: string
  stayLabel?: string
}

function LeaveConfirmDialog({
  shouldConfirm,
  title = '저장되지 않은 내용이 있어요',
  description = '지금 나가면 마지막 저장 후 작성한 내용이 사라져요',
  stayLabel = '이어 쓰기',
}: LeaveConfirmDialogProps) {
  const router = useRouter()
  const { pendingHref, cancelLeave } = useLeaveConfirm(shouldConfirm)
  // 트리거 없이 열려 Radix가 포커스를 되돌릴 곳이 없으므로 직접 보관
  const returnFocusRef = useRef<Element | null>(null)

  function handleOpenChange(isOpen: boolean) {
    if (!isOpen) {
      cancelLeave()
    }
  }

  function handleLeave() {
    if (!pendingHref) {
      return
    }
    cancelLeave()
    router.push(pendingHref as Route)
  }

  function handleOpenAutoFocus() {
    returnFocusRef.current = document.activeElement
  }

  function handleCloseAutoFocus(event: Event) {
    event.preventDefault()
    if (returnFocusRef.current instanceof HTMLElement) {
      returnFocusRef.current.focus()
    }
  }

  return (
    <Dialog open={pendingHref !== null} onOpenChange={handleOpenChange}>
      <DialogContent onOpenAutoFocus={handleOpenAutoFocus} onCloseAutoFocus={handleCloseAutoFocus}>
        <DialogHeader title={title} description={description} />
        <DialogFooter>
          <Button variant="secondary" onClick={handleLeave}>
            나가기
          </Button>
          <DialogClose asChild>
            <Button>{stayLabel}</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export { LeaveConfirmDialog }
