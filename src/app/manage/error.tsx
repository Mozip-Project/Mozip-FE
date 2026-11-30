'use client'

import { usePathname } from 'next/navigation'
import { ErrorState } from '@/components/ui/ErrorState/errorState'

const HOME_PATH = '/manage'

type ManageErrorProps = {
  retry: () => void
}

export default function ManageError({ retry }: ManageErrorProps) {
  // 오류 경계는 경로가 바뀔 때만 풀려 홈에서 난 오류는 같은 주소 링크 대신 다시 시도
  const isHome = usePathname() === HOME_PATH

  return (
    <main>
      <h1 className="sr-only">오류</h1>
      {isHome ? (
        <ErrorState kind="temporary" onRetry={retry} className="page-min-height" />
      ) : (
        <ErrorState kind="temporary" homeHref={HOME_PATH} className="page-min-height" />
      )}
    </main>
  )
}
