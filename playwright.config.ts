import { defineConfig, devices } from '@playwright/test'
import { E2E_MOCK_ROLE } from './e2e/mockRole'

// 개발 서버 CORS가 localhost:3000만 허용
const PORT = 3000
const BASE_URL = `http://localhost:${PORT}`
const SERVER_START_TIMEOUT_MS = 180_000
// 공용 개발 서버 응답을 기다리는 시간, 기본값(30초·5초)은 서버가 느릴 때 부족
const TEST_TIMEOUT_MS = 60_000
const EXPECT_TIMEOUT_MS = 10_000
const isCI = Boolean(process.env.CI)

export default defineConfig({
  testDir: './e2e',
  timeout: TEST_TIMEOUT_MS,
  expect: { timeout: EXPECT_TIMEOUT_MS },
  fullyParallel: true,
  // CI에 test.only가 남으면 나머지 테스트가 빠지므로 실패 처리
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 1 : undefined,
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: BASE_URL,
    // trace에는 개발 서버 주소가 든 번들이 담겨 CI artifact로 올리지 않도록 끔
    trace: 'off',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `pnpm build && pnpm start --port ${PORT}`,
    url: BASE_URL,
    // 떠 있는 pnpm dev는 MSW·다른 회원 설정일 수 있어 재사용하지 않음, 3000 포트를 비우고 실행
    reuseExistingServer: false,
    timeout: SERVER_START_TIMEOUT_MS,
    // 개발 서버 주소(NEXT_PUBLIC_GRAPHQL_ENDPOINT)는 로컬 .env.local 또는 CI 환경 변수에서 읽음
    env: {
      NEXT_PUBLIC_API_MOCKING: 'disabled',
      NEXT_PUBLIC_MOCK_ROLE: E2E_MOCK_ROLE,
      // 브라우저 요청을 같은 주소로 보내 CORS·쿠키 차이 제거
      NEXT_PUBLIC_API_PROXY: 'enabled',
      // 테스트 방문이 사용 분석에 섞이지 않게 비움
      NEXT_PUBLIC_MIXPANEL_TOKEN: '',
    },
  },
})
