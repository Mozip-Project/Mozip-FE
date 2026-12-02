'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/Button/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
} from '@/components/ui/Dialog/dialog'
import { useMeQuery } from '@/features/account/api/queries'
import { LOGIN_PATH } from '@/features/auth/routes'
import { getPostingApplyPath } from '@/features/posting/routes'
import type { ComponentProps } from 'react'

type PostingApplyButtonProps = Pick<ComponentProps<typeof Button>, 'size' | 'className'> & {
  postingId: string
}

function PostingApplyButton({ postingId, size = 'm', className }: PostingApplyButtonProps) {
  const { isSuccess: isLoggedIn } = useMeQuery()

  if (isLoggedIn) {
    return (
      <Button asChild size={size} className={className}>
        <Link href={getPostingApplyPath(postingId)}>지원하기</Link>
      </Button>
    )
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size={size} className={className}>
          지원하기
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader
          title="지원서를 작성하려면 로그인이 필요해요"
          description="로그인하고 지원서 작성을 시작해 보세요"
        />

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">취소</Button>
          </DialogClose>

          <Button asChild>
            <Link href={LOGIN_PATH}>로그인</Link>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export { PostingApplyButton }
