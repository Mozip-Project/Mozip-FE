import type { NextConfig } from 'next'

const uploadImageHostname = process.env.UPLOAD_IMAGE_HOSTNAME
const graphqlEndpoint = process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT
// 로컬 전용, 브라우저 요청 주소는 src/lib/apiEndpoint.ts가 같은 변수로 바꿈
const isApiProxyEnabled = process.env.NEXT_PUBLIC_API_PROXY === 'enabled'
const API_PROXY_SOURCES = ['/graphql', '/auth/:path*', '/api/:path*']

// 실서버 쿠키가 SameSite=Lax라 localhost에서 다른 사이트로 보내면 저장되지 않아 같은 주소에서 전달
function getApiProxyRewrites() {
  if (!isApiProxyEnabled || !graphqlEndpoint) {
    return []
  }
  const apiOrigin = new URL(graphqlEndpoint).origin
  return API_PROXY_SOURCES.map((source) => ({ source, destination: `${apiOrigin}${source}` }))
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  typedRoutes: true,
  cacheComponents: true,
  partialPrefetching: true,
  rewrites: getApiProxyRewrites,
  images: {
    // 업로드 이미지 호스트는 환경마다 달라 환경 변수로
    remotePatterns: uploadImageHostname
      ? [{ protocol: 'https', hostname: uploadImageHostname, pathname: '/**' }]
      : [],
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
      '*.svg': {
        // 경로 glob 규칙에서 next build 시 SVG가 객체로 들어와 RegExp 사용
        condition: { path: /src\/assets\/icons\// },
        // SVGO의 viewBox 제거로 크기를 줄인 아이콘이 잘리는 문제 방지
        loaders: [{ loader: '@svgr/webpack', options: { svgo: false } }],
        as: '*.js',
      },
    },
  },
}

export default nextConfig
