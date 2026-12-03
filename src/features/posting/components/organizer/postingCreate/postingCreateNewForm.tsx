'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState, type ComponentProps } from 'react'
import {
  getPostingEditPath,
  parsePostingEditPath,
  POSTING_CREATE_PATH,
} from '@/features/posting/routes'
import { PostingCreateForm } from './postingCreateForm'

// 새 공고는 들어올 때마다 빈 폼으로 시작, 뒤로·앞으로 가기는 입력 유지(bfcacheId)
function PostingCreateNewForm(props: ComponentProps<typeof PostingCreateForm>) {
  const router = useRouter()
  const pathname = usePathname()
  const [previousPathname, setPreviousPathname] = useState(pathname)
  const [restartCount, setRestartCount] = useState(0)
  // 이 화면에서 쓰다가 새 공고를 시작하며 떠난 공고
  const [leftPostingIds, setLeftPostingIds] = useState<string[]>([])

  // 첫 저장은 주소만 편집 주소로 바꿔 같은 화면이 남으므로, 거기서 다시 새 공고로 오면 직접 초기화
  if (pathname !== previousPathname) {
    setPreviousPathname(pathname)
    const leftPostingId = parsePostingEditPath(previousPathname)
    if (pathname === POSTING_CREATE_PATH && leftPostingId) {
      setRestartCount(restartCount + 1)
      setLeftPostingIds([...leftPostingIds, leftPostingId])
    }
  }

  // 뒤로 가기로 떠난 공고의 주소에 돌아오면 폼은 이미 비워져 있어 그 공고의 편집 화면을 새로 불러옴
  const currentPostingId = parsePostingEditPath(pathname)
  const returnedPostingId =
    currentPostingId && leftPostingIds.includes(currentPostingId) ? currentPostingId : null

  useEffect(() => {
    if (returnedPostingId) {
      router.replace(getPostingEditPath(returnedPostingId))
    }
  }, [returnedPostingId, router])

  if (returnedPostingId) {
    return null
  }

  return <PostingCreateForm key={`${router.bfcacheId}-${restartCount}`} {...props} />
}

export { PostingCreateNewForm }
