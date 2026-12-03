import { expect, test as base } from '@playwright/test'

type GraphQLFailure = {
  operation: string
  status: number
  messages: string[]
}

type GraphQLErrorBody = {
  errors: { message: string }[]
}

function isGraphQLErrorBody(body: unknown): body is GraphQLErrorBody {
  return typeof body === 'object' && body !== null && 'errors' in body && Array.isArray(body.errors)
}

// 조회만 통과, 문서 앞에 주석·fragment가 붙은 쓰기도 막히도록 query로 시작하는 것만 허용
function isGraphQLQuery(postData: unknown) {
  if (typeof postData !== 'object' || postData === null || !('query' in postData)) {
    return false
  }
  return typeof postData.query === 'string' && postData.query.trimStart().startsWith('query')
}

function readOperationName(postData: string | null) {
  const match = /"operationName"\s*:\s*"([^"]+)"/.exec(postData ?? '')
  return match?.[1] ?? 'unknown'
}

// 서버 응답 구조가 바뀌어 조회가 실패해도 화면은 멀쩡해 보일 수 있어 모든 테스트에서 브라우저가 보낸 GraphQL 요청의 실패 응답 검사
const test = base.extend<{ graphqlFailures: GraphQLFailure[]; writeGuard: void }>({
  // 실제 서버로 쓰기가 나가지 않게 기본 차단, 테스트는 나중에 등록한 page.route에서 필요한 요청만 처리하고 나머지는 route.fallback()
  writeGuard: [
    async ({ page }, use) => {
      await page.route('**/graphql', async (route) => {
        if (isGraphQLQuery(route.request().postDataJSON())) {
          await route.continue()
          return
        }
        await route.fulfill({
          json: { errors: [{ message: 'e2e에서 허용하지 않은 쓰기 요청 차단' }] },
        })
      })
      // 파일 업로드 주소 발급·인증 같은 REST 쓰기
      await page.route(/\/(api|auth)\//, async (route) => {
        if (route.request().method() === 'GET') {
          await route.continue()
          return
        }
        await route.fulfill({
          status: 403,
          json: { success: false, message: 'e2e에서 허용하지 않은 쓰기 요청 차단' },
        })
      })
      await use()
    },
    { auto: true },
  ],
  graphqlFailures: [
    async ({ page }, use) => {
      const failures: GraphQLFailure[] = []
      const pendingChecks: Promise<void>[] = []

      page.on('response', (response) => {
        if (!new URL(response.url()).pathname.endsWith('/graphql')) {
          return
        }
        const operation = readOperationName(response.request().postData())
        const status = response.status()
        const check = response
          .json()
          .then((body: unknown) => {
            if (isGraphQLErrorBody(body)) {
              const messages = body.errors.map((error) => error.message)
              failures.push({ operation, status, messages })
              return
            }
            // errors 없는 JSON으로 온 HTTP 실패(503 등)
            if (!response.ok()) {
              failures.push({ operation, status, messages: [] })
            }
          })
          // JSON이 아닌 실패(CORS 거절 등)는 상태만 기록, 이동으로 끊긴 정상 응답은 제외
          .catch(() => {
            if (!response.ok()) {
              failures.push({ operation, status, messages: [] })
            }
          })
        pendingChecks.push(check)
      })

      await use(failures)
      await Promise.all(pendingChecks)
      expect(failures, 'GraphQL 실패 응답').toEqual([])
    },
    { auto: true },
  ],
})

export { expect, test }
