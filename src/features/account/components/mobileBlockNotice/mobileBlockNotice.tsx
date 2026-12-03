'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import InfoIcon from '@/assets/icons/info.svg'
import { Button } from '@/components/ui/Button/button'
import { EmptyState } from '@/components/ui/EmptyState/emptyState'

// 전체 공고, 공고 상세 외 화면은 모바일 미지원, 모바일에서만 원래 화면 대신 표시
function MobileBlockNotice() {
  const router = useRouter()

  return (
    <main className="flex min-h-dvh flex-col justify-center px-page-padding tablet:hidden">
      <h1 className="sr-only">모바일 미지원 화면</h1>
      {/* TODO: 막힘 화면 디자인·문구 디자이너 확인 */}
      <EmptyState
        icon={<InfoIcon className="size-7" />}
        title="PC에서 확인해 주세요"
        description="모바일에서는 전체 공고와 공고 상세만 볼 수 있어요"
        actions={
          <>
            {/* 공고 상세 [지원하기]로 들어온 경우 보던 공고로 복귀 */}
            <Button variant="secondary" size="m" onClick={() => router.back()}>
              이전 화면으로
            </Button>
            <Button asChild size="m">
              <Link href="/">전체 공고 보기</Link>
            </Button>
          </>
        }
        className="border-0"
      />
    </main>
  )
}

export { MobileBlockNotice }
