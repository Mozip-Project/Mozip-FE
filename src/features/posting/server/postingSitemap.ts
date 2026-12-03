import { cacheLife } from 'next/cache'
import { connection } from 'next/server'
import { getPostings } from '@/features/posting/api/applicant/api'
import { getPostingDetailPath } from '@/features/posting/routes'

// 검색엔진은 한 번 수집한 주소를 기억해 최신 공고만 안내
const SITEMAP_POSTING_COUNT = 30

// sitemap을 반복 호출해도 백엔드 조회는 한 시간에 한 번, 실패는 캐시하지 않음
async function getCachedOpenPostingIds() {
  'use cache'
  cacheLife('hours')
  const { items } = await getPostings({ size: SITEMAP_POSTING_COUNT })
  return items.map(({ id }) => id)
}

// 목록은 모집 중 공고만 최신순으로 옴, 조회 실패는 공고 없음과 구분되도록 그대로 던짐
async function getOpenPostingPaths() {
  // 빌드 시점이 아닌 요청 시점의 모집 중 공고 조회
  await connection()

  const postingIds = await getCachedOpenPostingIds()
  return postingIds.map(getPostingDetailPath)
}

export { getOpenPostingPaths }
