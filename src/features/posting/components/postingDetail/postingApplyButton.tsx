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
import { ServerPostingUnsupportedButton } from '@/features/posting/components/demoServerPosting/serverPostingUnsupportedButton'
import { isServerPosting } from '@/features/posting/utils/demoServerPosting'
import { getPostingApplyPath } from '@/features/posting/utils/postingRoutes'
import type { ComponentProps } from 'react'

type PostingApplyButtonProps = Pick<ComponentProps<typeof Button>, 'size' | 'className'> & {
  postingId: string
}

function PostingApplyButton({ postingId, size = 'm', className }: PostingApplyButtonProps) {
  const { isSuccess: isLoggedIn } = useMeQuery()

  if (isLoggedIn) {
    // 시연 모드의 실서버 공고는 지원서 작성이 서버에 없어 안내만 (전시회 후 삭제)
    if (isServerPosting(postingId)) {
      return <ServerPostingUnsupportedButton size={size}>지원하기</ServerPostingUnsupportedButton>
    }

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
