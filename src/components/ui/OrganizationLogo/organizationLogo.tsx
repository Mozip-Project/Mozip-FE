'use client'

import Image from 'next/image'
import { useState } from 'react'
import { cn } from '@/lib/utils'

// 24: GNB 단체 선택, 46: 마이페이지 소속 단체
type OrganizationLogoSize = 24 | 46

const SIZE_CLASS = {
  24: 'size-6 text-caption1',
  46: 'size-11.5 text-body2',
} satisfies Record<OrganizationLogoSize, string>

type OrganizationLogoProps = {
  name: string
  // 없거나 불러오지 못하면 이름 첫 글자 표시
  logoUrl?: string | null
  size: OrganizationLogoSize
}

// 옆에 단체 이름이 같이 보이는 자리라 장식으로 처리
function OrganizationLogo({ name, logoUrl, size }: OrganizationLogoProps) {
  // 주소가 바뀌면 다시 시도하도록 실패한 주소를 기억
  const [failedLogoUrl, setFailedLogoUrl] = useState<string | null>(null)
  const imageUrl = logoUrl && logoUrl !== failedLogoUrl ? logoUrl : null

  return (
    <span
      aria-hidden
      className={cn(
        'relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-100 font-semibold text-neutral-subtle',
        SIZE_CLASS[size],
      )}
    >
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt=""
          fill
          sizes={`${size}px`}
          // presigned 주소가 조회마다 달라 Vercel 최적화 캐시 재사용 불가
          unoptimized
          className="object-cover"
          onError={() => setFailedLogoUrl(imageUrl)}
        />
      ) : (
        name.slice(0, 1)
      )}
    </span>
  )
}

export { OrganizationLogo }
