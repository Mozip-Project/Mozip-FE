import { expect, test } from './fixtures'

test('홈에서 공고 카드를 눌러 공고 상세로 이동한다', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: '전체 공고' })).toBeVisible()

  const firstPostingLink = page.getByRole('article').first().getByRole('link')
  const postingTitle = await firstPostingLink.innerText()
  // 지원하기 버튼이 쓰는 지원 이력 조회, 응답이 온 뒤 GraphQL 오류를 검사하도록 대기
  const myApplicationsResponse = page.waitForResponse((response) =>
    (response.request().postData() ?? '').includes('PostingMyApplications'),
  )
  await firstPostingLink.click()

  await expect(page).toHaveURL(/\/postings\/\d+$/)
  await expect(page.getByRole('heading', { level: 1, name: postingTitle })).toBeVisible()
  await myApplicationsResponse
})
