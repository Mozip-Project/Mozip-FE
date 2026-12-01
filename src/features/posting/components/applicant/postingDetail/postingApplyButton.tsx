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
import { ComingSoonButton } from '@/features/posting/components/comingSoonButton'
import type { ComponentProps } from 'react'

type PostingApplyButtonProps = Pick<ComponentProps<typeof Button>, 'size' | 'className'> & {
  // 지원서 작성 연결 때 이동 경로에 사용
  postingId: string
}

function PostingApplyButton({ size = 'm', className }: PostingApplyButtonProps) {
  const { isSuccess: isLoggedIn } = useMeQuery()

  if (isLoggedIn) {
    // TODO: 지원서 작성(recruitment) 실서버 연결 후 getPostingApplyPath(postingId) 링크로 교체
    return (
      <ComingSoonButton size={size} className={className}>
        지원하기
      </ComingSoonButton>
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
