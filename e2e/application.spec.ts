import { expect, test } from './fixtures'
import type { APIRequestContext, Page } from '@playwright/test'

// 포지션·사진·모든 문항 종류·면접 시간을 넣어 개발 서버에 만들어 둔 모집 중 공고
const POSTING_TITLE = 'E2E 용 테스트 공고'
// 장문형·활동 경험·파일 문항이 모두 있는 포지션
const POSITION_NAME = '기획'
const FAKE_APPLICATION_ID = 'e2e-application'
// 저장소로 가는 요청까지 가로채도록 같은 주소 아래에 둔 가짜 업로드 주소
const FAKE_UPLOAD_PATH = '/e2e-upload'
const DEPARTMENT = '컴퓨터공학과'
const TEXT_ANSWER = '테스트 답변'
const LINK_ANSWER = 'https://example.com/portfolio'
const ACTIVITY_ANSWER = {
  활동명: '테스트 동아리',
  '활동 기간': '202603202608',
  역할: '팀원',
  '주요 성과': '테스트 성과',
}
const PROFILE_PHOTO = {
  name: 'profile.png',
  mimeType: 'image/png',
  buffer: Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
    'base64',
  ),
}
const ATTACHMENT = {
  name: 'portfolio.pdf',
  mimeType: 'application/pdf',
  buffer: Buffer.from('%PDF-1.4\n%%EOF\n'),
}

type GraphQLRequestBody = {
  operationName?: string
  variables?: {
    id?: string
    postingId?: string
    input?: {
      department?: string
      positionId?: string
      profileImageFileKey?: string
      availableTimes?: string[]
      answers?: unknown[]
    }
  }
}

const POSTING_BY_TITLE_QUERY = `query E2EPostingByTitle($keyword: String) {
  postings(filter: { keyword: $keyword }) {
    items {
      id
      title
      positions {
        id
        name
      }
    }
  }
}`

type PostingByTitleData = {
  postings: { items: { id: string; title: string; positions: { id: string; name: string }[] }[] }
}

// 공개 조회라 회원 헤더 없이 요청, 공고를 다시 만들어도 되도록 ID가 아닌 제목으로 찾음
async function findTestPosting(request: APIRequestContext) {
  const response = await request.post('/graphql', {
    data: { query: POSTING_BY_TITLE_QUERY, variables: { keyword: POSTING_TITLE } },
  })
  const body: { data?: PostingByTitleData; errors?: { message: string }[] } = await response.json()

  if (body.errors) {
    throw new Error(`e2e 테스트 공고 조회 실패: ${JSON.stringify(body.errors)}`)
  }
  const posting = body.data?.postings.items.find(({ title }) => title === POSTING_TITLE)
  const position = posting?.positions.find(({ name }) => name === POSITION_NAME)

  if (!posting || !position) {
    throw new Error(
      `개발 서버에 모집 중인 "${POSTING_TITLE}" 공고와 "${POSITION_NAME}" 포지션이 필요합니다.`,
    )
  }
  return { postingId: posting.id, positionId: position.id }
}

// 프로필 사진·첨부 파일이 저장소에 쌓이지 않게 업로드 주소 발급과 전송을 가짜 응답으로 대신
async function mockFileUploads(page: Page) {
  let uploadCount = 0

  await page.route('**/api/files/presigned-url', async (route) => {
    uploadCount += 1
    const fileUrl = `${new URL(page.url()).origin}${FAKE_UPLOAD_PATH}/${uploadCount}`
    await route.fulfill({
      json: {
        success: true,
        code: 'OK',
        message: 'e2e 가짜 응답',
        data: { uploadUrl: fileUrl, fileKey: `e2e/${uploadCount}`, fileUrl },
      },
    })
  })
  await page.route(`**${FAKE_UPLOAD_PATH}/**`, (route) => route.fulfill({ status: 200, body: '' }))
}

// 임시 저장·제출은 가짜 응답으로 대신, 그 밖의 쓰기는 fixtures의 기본 차단으로 넘김
async function mockApplicationWrites(page: Page) {
  const savedDrafts: GraphQLRequestBody['variables'][] = []
  const submittedIds: (string | undefined)[] = []

  await page.route('**/graphql', async (route) => {
    const body: GraphQLRequestBody | null = route.request().postDataJSON()

    switch (body?.operationName) {
      case 'SaveApplicationDraft':
        savedDrafts.push(body?.variables)
        await route.fulfill({
          json: {
            data: {
              saveApplicationDraft: {
                id: FAKE_APPLICATION_ID,
                updatedAt: new Date().toISOString(),
              },
            },
          },
        })
        return
      case 'SubmitApplication':
        submittedIds.push(body?.variables?.id)
        await route.fulfill({ json: { data: { submitApplication: { id: FAKE_APPLICATION_ID } } } })
        return
      default:
        await route.fallback()
    }
  })

  return { savedDrafts, submittedIds }
}

test('모든 항목이 있는 공고에 지원서를 작성해 제출한다', async ({ page, request }) => {
  const { postingId, positionId } = await findTestPosting(request)
  const writes = await mockApplicationWrites(page)
  await mockFileUploads(page)

  await page.goto(`/postings/${postingId}`)
  // 데스크톱 헤더와 모바일 하단 바에 같은 링크가 있어 보이는 쪽 선택
  await page.getByRole('link', { name: '지원하기' }).filter({ visible: true }).first().click()

  await expect(page).toHaveURL(new RegExp(`/postings/${postingId}/apply$`))
  await page.getByRole('radio', { name: POSITION_NAME }).click()
  await expect(page.getByRole('heading', { level: 2, name: '프로필 확인' })).toBeVisible()
  await page.getByLabel('사진 변경').setInputFiles(PROFILE_PHOTO)
  await page.getByLabel('학과').fill(DEPARTMENT)
  await page.getByRole('button', { name: /^학년/ }).click()
  await page.getByRole('menuitemradio', { name: '1학년' }).click()
  await page.getByRole('button', { name: '다음' }).click()

  await expect(page).toHaveURL(/step=2$/)
  const main = page.getByRole('main')

  // 장문형
  const textAnswers = main.locator('textarea')
  await expect(textAnswers.first()).toBeVisible()
  for (const answer of await textAnswers.all()) {
    await answer.fill(TEXT_ANSWER)
  }

  // 활동 경험형
  for (const [label, value] of Object.entries(ACTIVITY_ANSWER)) {
    await main.getByLabel(label, { exact: true }).fill(value)
  }

  // 파일·링크
  await main.locator('input[type="file"]').setInputFiles(ATTACHMENT)
  await expect(main.getByText(ATTACHMENT.name)).toBeVisible()
  await main.getByLabel('URL').fill(LINK_ANSWER)
  await main.getByRole('button', { name: '링크 추가' }).click()

  // 면접 가능 시간
  await main
    .getByRole('button', { name: /^\d{2}:\d{2} ~ \d{2}:\d{2}$/ })
    .first()
    .click()

  await page.getByRole('button', { name: '지원서 제출' }).click()

  const submitDialog = page.getByRole('dialog', { name: '지원서를 제출할까요?' })
  await submitDialog.getByRole('checkbox', { name: /동의합니다/ }).check()
  await submitDialog.getByRole('button', { name: '제출하기' }).click()

  // 스크린 리더용 알림 문구('알림 지원서를 제출했어요')와 겹치지 않게 정확히 일치
  await expect(page.getByText('지원서를 제출했어요', { exact: true })).toBeVisible()
  await expect(page).toHaveURL(/\/applications$/)
  await expect(page.getByRole('heading', { level: 1, name: '내 지원' })).toBeVisible()

  // 제출은 직전에 저장한 지원서 id로 요청
  expect(writes.submittedIds).toEqual([FAKE_APPLICATION_ID])
  const savedDraft = writes.savedDrafts.at(-1)
  expect(savedDraft).toMatchObject({
    postingId,
    input: { department: DEPARTMENT, positionId, profileImageFileKey: 'e2e/1' },
  })
  expect(savedDraft?.input?.availableTimes).toHaveLength(1)
  // 장문형·활동 경험형·파일 문항 답변이 모두 전송
  expect(savedDraft?.input?.answers).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ content: TEXT_ANSWER }),
      expect.objectContaining({ content: expect.stringContaining(ACTIVITY_ANSWER.활동명) }),
      expect.objectContaining({
        attachments: [
          { type: 'FILE', url: 'e2e/2', fileName: ATTACHMENT.name },
          { type: 'LINK', url: LINK_ANSWER },
        ],
      }),
    ]),
  )
})
