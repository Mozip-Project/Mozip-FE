'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/Button/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader } from '@/components/ui/Dialog/dialog'
import { LOGIN_PATH } from '@/features/auth/routes'
import { COMING_SOON_TOAST, useToast } from '@/providers/toastProvider'

type RegisteredPhoneDialogProps = {
  // 화면 형식 번호, null이면 닫힘
  phone: string | null
  onClose: () => void
}

function RegisteredPhoneDialog({ phone, onClose }: RegisteredPhoneDialogProps) {
  const { showToast } = useToast()

  function handleFindAccount() {
    onClose()
    showToast(COMING_SOON_TOAST)
  }

  return (
    <Dialog
      open={phone !== null}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          onClose()
        }
      }}
    >
      <DialogContent>
        <DialogHeader
          title="이미 가입된 번호예요"
          description={`${phone ?? ''}로 가입한 계정이 있어요. 이 번호로 로그인해 주세요.`}
        />
        <DialogFooter>
          <Button variant="secondary" onClick={handleFindAccount}>
            계정 찾기
          </Button>
          <Button asChild>
            <Link href={LOGIN_PATH}>로그인</Link>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export { RegisteredPhoneDialog }
