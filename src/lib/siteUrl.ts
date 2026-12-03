const LOCAL_SITE_URL = 'http://localhost:3000'

// sitemap·robots·metadata에 쓰는 사이트 절대 주소
function getSiteUrl() {
  if (process.env.SITE_URL) {
    return process.env.SITE_URL
  }
  // SITE_URL 없는 Vercel 미리보기 배포는 배포 주소 사용
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`
  }
  return LOCAL_SITE_URL
}

export { getSiteUrl }
