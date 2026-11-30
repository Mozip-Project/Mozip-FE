'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button/button'
import { Checkbox } from '@/components/ui/Checkbox/checkbox'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
} from '@/components/ui/Dialog/dialog'
import { useWithdraw } from '@/features/account/hooks/useWithdraw'

const WITHDRAWAL_NOTICES = [
  '진행 중인 지원은 모두 취소되고, 지원 내역과 스크랩이 삭제돼요.',
  '운영진으로 소속된 단체에서 나가게 돼요.',
  '탈퇴한 뒤에는 되돌릴 수 없어요.',
] as const

type Withdrawal = ReturnType<typeof useWithdraw>

// 요청 상태를 다이얼로그 밖에 두고, 요청 중에는 Esc, 바깥 클릭으로 닫히지 않게 해 중복 요청 방지
function WithdrawalDialog() {
  const [isOpen, setIsOpen] = useState(false)
  // 실패하면 다이얼로그를 닫아 실패 토스트가 오버레이에 가려지지 않도록
  const withdrawal = useWithdraw({ onFailed: () => setIsOpen(false) })

  function preventCloseWhilePending(event: Event) {
    if (withdrawal.isWithdrawing) {
      event.preventDefault()
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="critical" size="m">
          회원 탈퇴
        </Button>
      </DialogTrigger>
      <DialogContent
        onEscapeKeyDown={preventCloseWhilePending}
        onInteractOutside={preventCloseWhilePending}
        className="px-padding-xxl pt-padding-xxl"
      >
        <WithdrawalConfirmForm withdrawal={withdrawal} />
      </DialogContent>
    </Dialog>
  )
}

type WithdrawalConfirmFormProps = {
  withdrawal: Withdrawal
}

function WithdrawalConfirmForm({ withdrawal }: WithdrawalConfirmFormProps) {
  const [hasConfirmedNotice, setHasConfirmedNotice] = useState(false)
  const { withdraw, isWithdrawing } = withdrawal

  return (
    <>
      <div className="flex w-full flex-col items-start gap-gap-m">
        <DialogHeader
          title="정말 탈퇴하시겠어요?"
          description="탈퇴 전 아래 내용을 확인해 주세요"
        />
        <ul className="w-full rounded-m bg-neutral-weak px-padding-m py-padding-s text-label1 font-normal break-keep text-neutral-muted">
          {WITHDRAWAL_NOTICES.map((notice) => (
            <li key={notice} className="before:content-['·_']">
              {notice}
            </li>
          ))}
        </ul>
        <Checkbox
          checked={hasConfirmedNotice}
          onCheckedChange={(checked) => setHasConfirmedNotice(checked === true)}
        >
          안내를 확인했어요
        </Checkbox>
      </div>
      <DialogFooter>
        <DialogClose asChild>
          <Button variant="secondary" disabled={isWithdrawing}>
            취소
          </Button>
        </DialogClose>
        <Button
          variant="critical"
          disabled={!hasConfirmedNotice || isWithdrawing}
          onClick={withdraw}
        >
          탈퇴하기
        </Button>
      </DialogFooter>
    </>
  )
}

export { WithdrawalDialog }
