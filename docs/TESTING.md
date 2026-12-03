# 테스트

## 명령어

- `pnpm test`: 감시 모드. 파일을 저장할 때마다 관련 테스트를 다시 실행합니다. 개발 중에 켜 둡니다.
- `pnpm test:run`: 한 번만 실행하고 종료합니다. CI에서 사용합니다.
- `pnpm test:e2e`: 실제 브라우저로 화면 흐름을 확인합니다. 아래 "E2E 테스트"를 참고합니다.

## 파일 위치와 이름

테스트는 대상 파일 바로 옆에 둡니다. 단, `src/components/ui/`의 공용 컴포넌트는 폴더에 컴포넌트와 스토리만 두므로 테스트를 `src/components/ui/__tests__/`에 둡니다. Vitest는 `*.test.ts`, `*.test.tsx` 파일을 자동으로 찾습니다.

```text
find-overlap.ts
find-overlap.test.ts      # 함수 테스트
ScrapButton.tsx
ScrapButton.test.tsx      # 컴포넌트 테스트
```

## 무엇을 테스트할까

| 대상                                                       | 판단                          |
| ---------------------------------------------------------- | ----------------------------- |
| 계산·변환 로직 (면접 시간 배정, 지원 상태 전환, 날짜 처리) | 분기나 경계값이 있으면 테스트 |
| 도메인 화면의 폼·목록처럼 사용자가 조작하는 흐름           | 핵심 흐름 위주로 테스트       |
| `src/components/ui/` 공용 컴포넌트                         | 직접 연결한 접근성만 테스트   |
| 단순히 텍스트를 보여주는 화면                              | 테스트하지 않음               |

공용 컴포넌트는 radix나 브라우저가 이미 보장하는 동작(포커스 이동, Esc로 닫기, 클릭)을 다시 테스트하지 않습니다. 계산은 `src/utils/`로 빼서 그쪽에서 테스트하고, 컴포넌트에서는 직접 붙인 `aria-*`나 화면 낭독기용 문구처럼 깨져도 눈에 보이지 않는 부분만 확인합니다. 동작은 Storybook에서 직접 확인합니다.

## 예시 1: 함수

```ts
import { describe, expect, it } from 'vitest'
import { findOverlap } from './find-overlap'

describe('findOverlap', () => {
  it('끝과 시작이 딱 맞닿기만 하면 겹친 게 아니다', () => {
    expect(findOverlap({ start: 600, end: 660 }, { start: 660, end: 720 })).toBeNull()
  })
})
```

- `describe`: 테스트 묶음 (무엇을 테스트하는지)
- `it`: 테스트 하나 (어떤 상황에서 어떻게 되어야 하는지)
- `expect(실제값).toXxx(기대값)`: 확인. 하나라도 틀리면 그 테스트는 실패합니다.

정상 케이스보다 **경계값**(딱 맞닿는 시간, 빈 배열, 0명)이 버그를 더 잘 잡습니다.

## 예시 2: 컴포넌트

```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { ScrapButton } from './ScrapButton'

it('누르면 스크랩 상태가 된다', async () => {
  const user = userEvent.setup()
  render(<ScrapButton />) // 1. 그리기

  await user.click(screen.getByRole('button', { name: '스크랩' })) // 2. 찾아서 누르기

  expect(screen.getByRole('button', { name: '스크랩 취소' })).toBeInTheDocument() // 3. 확인
})
```

- 요소는 `className`이 아니라 **사용자가 보는 기준**(`getByRole`, `getByLabelText`, `getByText`)으로 찾습니다. 스타일을 바꿔도 테스트가 깨지지 않습니다.
- 클릭과 입력은 `user-event`를 사용하고, `await`를 붙입니다.

## E2E 테스트

Playwright로 실제 브라우저를 띄워 화면 흐름을 확인합니다. MSW를 끄고 개발 서버에 직접 요청해서, 서버 응답이 바뀌어 화면이 깨지는 경우를 잡습니다(결정 기록 021).

### 실행

```bash
pnpm exec playwright install chromium   # 처음 한 번
pnpm test:e2e
```

- `pnpm dev`를 끄고 실행합니다. 개발 서버가 `localhost:3000`에서 온 요청만 받아서 테스트도 3000 포트를 씁니다.
- 실행할 때마다 `pnpm build` 후 서버를 띄우므로 1~2분 걸립니다.
- `.env.local`에 `NEXT_PUBLIC_GRAPHQL_ENDPOINT`가 있어야 합니다. 목킹 여부와 회원은 `playwright.config.ts`가 정하므로 `.env.local`의 값과 상관없습니다.
- 실패하면 `test-results/`의 `error-context.md`에 그 시점의 화면 구조가 남습니다.
- PR을 올리거나 `main`에 머지하면 `e2e.yml`이 같은 명령을 실행합니다. 개발 서버 주소는 저장소 Secret `E2E_GRAPHQL_ENDPOINT`에서 읽습니다.

### 파일

```text
e2e/
├── fixtures.ts             # 모든 테스트 공통: GraphQL 오류 응답이 있으면 실패
├── mockRole.ts             # 테스트에 쓰는 개발용 회원
├── pages.spec.ts           # 화면별로 열리는지 확인(조회 실패 감지)
├── posting.spec.ts         # 홈 → 공고 상세
├── application.spec.ts     # 지원서 작성 → 제출
└── postingCreate.spec.ts   # 공고 작성 → 임시 저장 → 삭제
```

### 작성 기준

- `test`와 `expect`는 `@playwright/test`가 아니라 `./fixtures`에서 가져옵니다. 화면은 멀쩡해 보여도 조회가 실패한 경우를 잡기 위해서입니다.
- 조회는 개발 서버의 실제 응답을 씁니다.
- 지원서 제출, 공고 게시, 메일 발송처럼 되돌릴 수 없는 쓰기는 `page.route`로 가로채 가짜 응답을 줍니다.
- 작성 중 공고처럼 지울 수 있는 쓰기는 실제로 보내고, 테스트 끝에서 지웁니다. 중간에 실패해도 지워지도록 `finally`에서 제목으로 찾아 정리합니다. 공고 대표 이미지 업로드도 실제로 나가며, 올린 1 × 1 이미지는 저장소에 남습니다.
- 쓰기는 `fixtures.ts`가 모든 테스트에서 기본으로 막습니다(GraphQL은 `query`로 시작하지 않는 요청, REST는 `/api/`·`/auth/`의 GET 아닌 요청). 테스트는 나중에 등록한 `page.route`에서 필요한 요청만 처리하고 나머지는 `route.fallback()`으로 넘깁니다. 모르는 쓰기가 생기면 테스트가 실패합니다.
- 특정 공고 ID에 고정하지 않습니다. 개발 서버 데이터는 계속 바뀌므로 실행할 때 조건에 맞는 공고를 찾습니다.
- 지원서 테스트는 개발 서버에 만들어 둔 모집 중 공고 "E2E 용 테스트 공고"를 제목으로 찾아 씁니다. 포지션, 프로필 사진, 장문형·활동 경험형·파일 문항, 면접 시간이 모두 들어 있습니다. 이 공고를 지우거나 마감하면 테스트가 실패하고, 개발용 운영진 회원으로 이 공고에 실제 지원하면 지원하기 버튼이 사라져 실패합니다.
- 지원서의 프로필 사진·첨부 파일 업로드는 가짜 응답으로 대신해 저장소에 남기지 않습니다.
- 요소는 단위 테스트와 같이 `getByRole`, `getByLabel`, `getByText`로 찾습니다.

```ts
import { expect, test } from './fixtures'

test('홈에서 공고 카드를 눌러 공고 상세로 이동한다', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('article').first().getByRole('link').click()

  await expect(page).toHaveURL(/\/postings\/\d+$/)
})
```

## 한계

- 단위 테스트는 비동기 Server Component나 실제 브라우저 동작(스크롤, 레이아웃)을 확인하기 어렵습니다. 화면 흐름은 E2E 테스트로 확인합니다.
- E2E 테스트는 개발 서버 데이터에 기대므로, 모집 중 공고가 없거나 개발용 회원의 데이터가 바뀌면 코드 변경 없이도 실패할 수 있습니다. CI(`e2e.yml`)에서 실패하면 Actions 실행 화면의 `playwright-report` artifact에서 원인을 확인합니다.
- 디자인이 맞는지는 테스트가 아니라 실제 화면으로 확인합니다.
