import { getSiteUrl } from '@/lib/siteUrl'
import type { MetadataRoute } from 'next'

// 로그인해야 보이는 화면은 수집 제외
const LOGIN_REQUIRED_PATHS = [
  '/manage',
  '/mypage',
  '/applications',
  '/organizations',
  '/postings/*/apply',
]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: LOGIN_REQUIRED_PATHS },
    sitemap: new URL('/sitemap.xml', getSiteUrl()).toString(),
  }
}
