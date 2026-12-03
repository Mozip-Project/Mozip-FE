import { expect, test } from './fixtures'
import { E2E_MOCK_ROLE } from './mockRole'
import type { APIRequestContext, Page } from '@playwright/test'

// 작성 중 목록에서 찾을 수 있게 실행마다 다른 제목
const POSTING_TITLE = `e2e 공고 ${Date.now()}`
const RECRUIT_PERIOD_DAYS = 7
const WEEKDAY_LABELS = ['일', '월', '화', '수', '목', '금', '토']
// 임시 저장한 공고는 지울 수 있어 실제 서버로 보내는 쓰기
const ALLOWED_MUTATIONS = ['SavePostingDraft', 'DeletePosting']
// 대표 이미지 업로드 주소 발급, 올린 1 × 1 이미지는 저장소에 남음
const PRESIGNED_URL_PATH = '**/api/files/presigned-url'
const DRAFT_POSTINGS_QUERY = `query E2EDraftPostings {
  me {
    memberships {
      organization {
        id
      }
    }
  }
}`
const ORGANIZATION_DRAFTS_QUERY = `query E2EOrganizationDrafts($organizationId: ID!) {
  organizationPostings(organizationId: $organizationId, status: [DRAFT]) {
    postings {
      id
      title
    }
  }
}`
const DELETE_POSTING_MUTATION = `mutation E2EDeletePosting($id: ID!) { deletePosting(id: $id) }`
// 대표 이미지 압축이 실제 이미지를 읽어 1 × 1 PNG 사용
const MAIN_IMAGE = {
  name: 'main.png',
  mimeType: 'image/png',
  buffer: Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
    'base64',
  ),
}

type GraphQLRequestBody = {
  operationName?: string
}

type MembershipsData = {
  me: { memberships: { organization: { id: string } }[] }
}

type DraftPostingsData = {
  organizationPostings: { postings: { id: string; title: string }[] }
}

function getDateAfterDays(days: number) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date
}

// 달력 날짜 버튼의 접근 가능한 이름과 같은 형식
function toCalendarDateLabel(date: Date) {
  const weekday = WEEKDAY_LABELS[date.getDay()]
  return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일 ${weekday}요일`
}

// 작성 중 공고 저장·삭제와 이미지 업로드만 실제 서버로 보내고, 게시 같은 나머지 쓰기는 fixtures의 기본 차단으로 넘김
async function allowDraftWrites(page: Page) {
  await page.route('**/graphql', async (route) => {
    const body: GraphQLRequestBody | null = route.request().postDataJSON()

    if (ALLOWED_MUTATIONS.includes(body?.operationName ?? '')) {
      await route.continue()
      return
    }
    await route.fallback()
  })
  await page.route(PRESIGNED_URL_PATH, (route) => route.continue())
}

async function requestGraphQL<TData>(
  request: APIRequestContext,
  query: string,
  variables?: Record<string, string>,
) {
  const response = await request.post('/graphql', {
    headers: { 'X-Mock-Role': E2E_MOCK_ROLE },
    data: { query, variables },
  })
  const body: { data?: TData; errors?: { message: string }[] } = await response.json()

  if (!body.data || body.errors) {
    throw new Error(`e2e 공고 정리 요청 실패: ${JSON.stringify(body.errors)}`)
  }
  return body.data
}

// 저장 응답을 받기 전에 실패해도 찾을 수 있게 ID가 아닌 제목으로 남은 공고 정리
async function deleteLeftoverDrafts(request: APIRequestContext) {
  const { me } = await requestGraphQL<MembershipsData>(request, DRAFT_POSTINGS_QUERY)

  for (const { organization } of me.memberships) {
    const { organizationPostings } = await requestGraphQL<DraftPostingsData>(
      request,
      ORGANIZATION_DRAFTS_QUERY,
      { organizationId: organization.id },
    )
    const leftovers = organizationPostings.postings.filter(({ title }) => title === POSTING_TITLE)

    for (const { id } of leftovers) {
      await requestGraphQL(request, DELETE_POSTING_MUTATION, { id })
    }
  }
}

async function pickDate(page: Page, dateButton: ReturnType<Page['getByRole']>, date: Date) {
  await dateButton.click()
  // 앞서 닫은 달력이 닫히는 동안 함께 남아 있어 방금 연 달력만 선택
  const calendar = page.getByRole('dialog', { name: /선택$/ }).last()
  const day = calendar.getByRole('button', { name: toCalendarDateLabel(date) })
  // 달력이 뜨기 전에 판정해 달을 잘못 넘기지 않게 대기
  await expect(calendar).toBeVisible()
  // 달이 넘어가는 날짜는 다음 달로 이동
  if (!(await day.isVisible())) {
    await calendar.getByRole('button', { name: '다음 달' }).click()
  }
  await day.click()
}

test('새 공고를 끝까지 작성해 임시 저장하고 삭제한다', async ({ page, request }) => {
  await allowDraftWrites(page)

  try {
    await page.goto('/manage')
    await page.getByRole('button', { name: '새 공고 만들기' }).click()
    const startDialog = page.getByRole('dialog', { name: '새 공고를 만들어 볼까요?' })
    await startDialog.getByRole('radio', { name: /서류에서 끝나요/ }).click()
    await startDialog.getByRole('button', { name: '다음' }).click()

    await expect(page.getByRole('heading', { level: 2, name: '기본 정보' })).toBeVisible()
    await page.getByLabel('공고 제목').fill(POSTING_TITLE)
    await page.locator('input[type="file"]').setInputFiles(MAIN_IMAGE)
    await page.getByRole('checkbox', { name: '대학생' }).check()
    // 달력의 '다음 달' 버튼과 구분
    const nextButton = page.getByRole('button', { name: '다음', exact: true })
    await nextButton.click()

    // 첫 저장에서 공고가 만들어지며 주소가 편집 주소로 변경
    await expect(page).toHaveURL(/\/manage\/postings\/\d+\/edit/)

    await expect(page.getByRole('heading', { level: 2, name: '모집 일정' })).toBeVisible()
    await pickDate(
      page,
      page.getByRole('group', { name: /^모집 시작/ }).getByRole('button', { name: /^날짜/ }),
      getDateAfterDays(0),
    )
    await pickDate(
      page,
      page.getByRole('group', { name: /^모집 마감/ }).getByRole('button', { name: /^날짜/ }),
      getDateAfterDays(RECRUIT_PERIOD_DAYS),
    )
    await pickDate(
      page,
      page.getByRole('button', { name: /^최종 결과 발표일/ }),
      getDateAfterDays(RECRUIT_PERIOD_DAYS + 1),
    )
    await nextButton.click()

    await expect(page.getByRole('heading', { level: 2, name: '모집 유형' })).toBeVisible()
    await page.getByRole('radio', { name: '통합 모집' }).click()
    await nextButton.click()

    // 지원서 양식은 처음 들어올 때 채워지는 기본 문항 그대로 사용
    await expect(page.getByText('기본 문항 3개를 추가했어요', { exact: true })).toBeVisible()
    await nextButton.click()

    await expect(page.getByRole('button', { name: '공고 게시' })).toBeVisible()
    await page.getByRole('button', { name: '임시 저장' }).click()
    await expect(page.getByText('임시 저장했어요', { exact: true })).toBeVisible()

    await page.goto('/manage')
    await page.getByRole('tab', { name: /작성 중/ }).click()
    await page.getByRole('button', { name: `${POSTING_TITLE} 메뉴` }).click()
    await page.getByRole('menuitem', { name: '공고 삭제' }).click()
    await page
      .getByRole('dialog', { name: '작성 중인 공고를 삭제할까요?' })
      .getByRole('button', { name: '삭제' })
      .click()

    await expect(page.getByText('공고를 삭제했어요', { exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: `${POSTING_TITLE} 메뉴` })).toBeHidden()
  } finally {
    // 중간에 실패해도 작성 중 공고가 개발 서버에 남지 않게 정리
    await deleteLeftoverDrafts(request)
  }
})
