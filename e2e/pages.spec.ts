import { expect, test } from './fixtures'
import type { Page } from '@playwright/test'

// 조작 없이 열기만 해도 fixtures가 브라우저에서 나간 조회의 실패(GraphQL 오류 응답)를 잡음
const PAGES = [
  { path: '/applications', title: '내 지원' },
  { path: '/mypage', title: '계정 설정' },
  { path: '/mypage/edit', title: '정보 수정' },
  { path: '/mypage/notifications', title: '알림 설정' },
  { path: '/manage', title: '운영진 홈' },
  { path: '/manage/organization', title: '단체 프로필' },
  { path: '/manage/organization/members', title: '운영진' },
]

// 공고 ID 뒤에 붙는 운영진 모집 화면
const MANAGED_POSTING_PAGES = [
  { subPath: '', title: '공고 관리' },
  { subPath: '/applicants', title: '지원자 관리' },
  { subPath: '/documents', title: '서류 평가' },
  { subPath: '/documents/summary', title: '서류 평가 취합' },
]

// 첫 화면이 그려진 뒤 나가는 조회까지 응답을 받도록 대기
async function expectPageLoaded(page: Page, title: string) {
  await page.waitForLoadState('networkidle')
  await expect(page).toHaveTitle(new RegExp(title))
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
}

for (const { path, title } of PAGES) {
  test(`${title} 화면(${path})이 열린다`, async ({ page }) => {
    await page.goto(path)
    await expectPageLoaded(page, title)
  })
}

for (const { subPath, title } of MANAGED_POSTING_PAGES) {
  test(`운영진 ${title} 화면이 열린다`, async ({ page }) => {
    // 공고 ID 없는 주소는 첫 진행 중 공고로 이동, 특정 공고 ID에 고정하지 않으려고 사용
    await page.goto('/manage/postings')
    await expect(page).toHaveURL(/\/manage\/postings\/\d+$/)

    await page.goto(`${new URL(page.url()).pathname}${subPath}`)
    await expectPageLoaded(page, title)
  })
}
