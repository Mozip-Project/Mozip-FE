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
import { usePostingMyApplicationsQuery } from '@/features/recruitment/api/applicant/queries'
import { getSubmittedApplicationPath } from '@/features/recruitment/routes'
import type { ComponentProps } from 'react'

type PostingApplyButtonProps = Pick<ComponentProps<typeof Button>, 'size' | 'className'> & {
  postingId: string
  // 빈 배열은 포지션 없는 모집
  positionIds: readonly string[]
}

// 남은 포지션이 없으면 제출한 지원서로
function LoggedInApplyButton({ postingId, positionIds, size, className }: PostingApplyButtonProps) {
  const { data: myApplications } = usePostingMyApplicationsQuery(postingId)
  const submittedApplications =
    myApplications?.filter((application) => application.submittedAt !== null) ?? []
  const hasNothingToApply =
    positionIds.length > 0
      ? positionIds.every((positionId) =>
          submittedApplications.some(({ position }) => position?.id === positionId),
        )
      : submittedApplications.length > 0
  const latestSubmitted = submittedApplications.toSorted((a, b) =>
    (b.submittedAt ?? '').localeCompare(a.submittedAt ?? ''),
  )[0]

  if (hasNothingToApply && latestSubmitted) {
    return (
      <Button asChild variant="secondary" size={size} className={className}>
        <Link href={getSubmittedApplicationPath(latestSubmitted.id)}>내 지원서 보기</Link>
      </Button>
    )
  }
  return (
    <Button asChild size={size} className={className}>
      <Link href={getPostingApplyPath(postingId)}>지원하기</Link>
    </Button>
  )
}

function PostingApplyButton({
  postingId,
  positionIds,
  size = 'm',
  className,
}: PostingApplyButtonProps) {
  const { isSuccess: isLoggedIn } = useMeQuery()

  // 내 지원서는 로그인해야 조회 가능
  if (isLoggedIn) {
    return (
      <LoggedInApplyButton
        postingId={postingId}
        positionIds={positionIds}
        size={size}
        className={className}
      />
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
