'use client'

import { useRef, useState } from 'react'
import TrashIcon from '@/assets/icons/trash.svg'
import { ActionMenu } from '@/components/ui/ActionMenu/actionMenu'
import { Button } from '@/components/ui/Button/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
} from '@/components/ui/Dialog/dialog'
import { DropdownMenuItem } from '@/components/ui/DropdownMenu/dropdownMenu'
import { useDeletePostingMutation } from '@/features/posting/api/organizer/queries'
import { useToast } from '@/providers/toastProvider'

// Figma 기준 ⋯ 버튼 바로 아래 1px
const MENU_SIDE_OFFSET_PX = 1

type DraftPostingMenuProps = {
  postingId: string
  title: string
}

function DraftPostingMenu({ postingId, title }: DraftPostingMenuProps) {
  const anchorRef = useRef<HTMLDivElement>(null)
  // 삭제로 메뉴 버튼이 사라지면 같은 탭으로 focus 이동
  const deletedTabRef = useRef<HTMLElement | null>(null)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const { mutateAsync: deletePosting } = useDeletePostingMutation()
  const { showToast } = useToast()

  function focusAfterDialogClose(event: Event) {
    event.preventDefault()
    if (deletedTabRef.current) {
      // 탭은 고정 툴바 안이라 스크롤 없이 처리
      deletedTabRef.current.focus({ preventScroll: true })
      return
    }
    anchorRef.current?.querySelector('button')?.focus()
  }

  function handleSelectDelete() {
    deletedTabRef.current = null
    setIsConfirmOpen(true)
  }

  // 목록에서 먼저 빠져 이 컴포넌트가 사라져도 안내하도록 mutateAsync 사용
  async function handleDelete() {
    const panel = anchorRef.current?.closest('[role=tabpanel]')
    const tabId = panel?.getAttribute('aria-labelledby')
    deletedTabRef.current = tabId ? document.getElementById(tabId) : null
    setIsConfirmOpen(false)

    try {
      await deletePosting(postingId)
      showToast({ title: '공고를 삭제했어요' })
    } catch {
      showToast({ title: '공고를 삭제하지 못했어요. 다시 시도해 주세요.', icon: 'error' })
    }
  }

  return (
    <div ref={anchorRef} className="contents">
      <ActionMenu
        label={`${title} 메뉴`}
        sideOffset={MENU_SIDE_OFFSET_PX}
        onCloseAutoFocus={(event) => {
          // 확인 모달이 focus를 가져가도록 메뉴 버튼으로 되돌리지 않음
          if (isConfirmOpen) {
            event.preventDefault()
          }
        }}
      >
        <DropdownMenuItem onSelect={handleSelectDelete}>
          <TrashIcon aria-hidden />
          공고 삭제
        </DropdownMenuItem>
      </ActionMenu>
      <Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <DialogContent onCloseAutoFocus={focusAfterDialogClose}>
          <DialogHeader
            icon={<TrashIcon />}
            title="작성 중인 공고를 삭제할까요?"
            description="삭제한 공고는 되돌릴 수 없어요."
          />
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="secondary">취소</Button>
            </DialogClose>
            <Button variant="critical" onClick={() => void handleDelete()}>
              삭제
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export { DraftPostingMenu }
