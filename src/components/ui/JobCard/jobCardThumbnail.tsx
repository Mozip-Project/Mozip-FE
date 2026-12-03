'use client'

import Image from 'next/image'
import { useState } from 'react'
import { cn } from '@/lib/utils'

type JobCardThumbnailProps = {
  src: string
  loading: 'eager' | 'lazy'
  fetchPriority: 'high' | 'auto'
}

function JobCardThumbnail({ src, loading, fetchPriority }: JobCardThumbnailProps) {
  const [isLoaded, setIsLoaded] = useState(false)
  // 첫 화면 썸네일은 hydration을 기다리지 않고 받는 대로 표시
  const isVisible = loading === 'eager' || isLoaded

  return (
    <Image
      src={src}
      alt=""
      fill
      sizes="(min-width: 1280px) 322px, 100vw"
      loading={loading}
      fetchPriority={fetchPriority}
      // presigned 주소가 조회마다 달라 Vercel 최적화 캐시 재사용 불가
      unoptimized
      onLoad={() => setIsLoaded(true)}
      // 지연 로드 썸네일은 받는 대로 툭 나타나지 않게 페이드인, 확대는 썸네일 영역 안에서만 해 카드 크기 유지
      className={cn(
        'object-cover motion-safe:transition-[opacity,scale] motion-safe:duration-300 motion-safe:ease-out motion-safe:group-hover/job-card:scale-120',
        isVisible ? 'opacity-100' : 'opacity-0',
      )}
    />
  )
}

export { JobCardThumbnail }
