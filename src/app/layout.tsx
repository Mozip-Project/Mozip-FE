import { Suspense } from 'react'
import { ScenarioTracker } from '@/features/analytics/components/scenarioTracker'
import { getSiteUrl } from '@/lib/siteUrl'
import { MockProvider } from '@/providers/mockProvider'
import { QueryProvider } from '@/providers/queryProvider'
import type { Metadata, Viewport } from 'next'
import './globals.css'

const SITE_NAME = 'mozip.'
const SITE_DESCRIPTION = '모집의 처음부터 끝까지 한 곳에서'

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  openGraph: {
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    siteName: SITE_NAME,
    locale: 'ko_KR',
    type: 'website',
  },
}

// 아이폰 노치·홈 표시줄 영역까지 그리고 고정 바에서 safe-area 여백 처리
export const viewport: Viewport = {
  viewportFit: 'cover',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ko" className="h-full page-scroll-padding antialiased">
      <body className="flex min-h-full flex-col pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)]">
        <MockProvider>
          <QueryProvider>{children}</QueryProvider>
        </MockProvider>
        {/* 주소의 단계 값을 읽어 정적 렌더링 경계 필요 */}
        <Suspense>
          <ScenarioTracker />
        </Suspense>
      </body>
    </html>
  )
}
