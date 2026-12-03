# 프로젝트 구조

> 팀이 정한 프론트엔드 구조 기준입니다. 새로 정한 기준은 `.claude/decisions/records/`에 기록하고 이 문서에 반영합니다.

## MOZIP 구조에 영향을 주는 특징

- **사용자가 두 종류**: 지원자와 운영진은 화면, 레이아웃, 권한이 다릅니다.
- **양쪽이 같은 데이터를 씁니다**: 공고, 지원서, 면접 데이터가 지원자 화면과 운영진 화면에 모두 나옵니다.
- **API 중심**: 대부분의 화면이 백엔드 데이터를 다루고, AI 기능도 API로 받습니다.
- **무거운 폼과 인터랙션**: 지원서 작성, 문항 설정, 캘린더, 면접표, 실시간 면접 보드가 있습니다.

## `app/`은 라우팅만 담당합니다

`page.tsx`는 화면에 무엇을 어떤 순서로 둘지만 정합니다. API 호출, 비즈니스 로직, 화면 컴포넌트는 `app/` 밖에 둡니다.

## 영역을 지원자, 운영진, 인증으로 나눕니다

```text
src/app/
├── layout.tsx       # html·body, 전역 폰트·스타일·Provider
├── (auth)/          # 로그인·회원가입 (로그아웃 GNB·토스트 Provider)
├── (public)/        # 로그인 여부와 상관없이 보는 화면 (홈 `/` 전체 공고·공고 상세, 로그인 여부로 GNB 선택)
├── (applicant)/     # 지원자 영역 (지원자용 레이아웃, 로그인 필요)
└── manage/          # 운영진 영역 (운영진용 레이아웃·토스트 Provider, 인증 필요)
```

괄호로 감싼 폴더(route group)는 URL에 포함되지 않습니다. 영역마다 `layout.tsx`를 따로 두어 헤더, 네비게이션, 권한 처리를 분리합니다.

## 라우팅 구조

전체 경로 목록은 `src/app/`의 폴더 구조가 기준이며 이 문서에 따로 적지 않습니다. `typedRoutes`가 켜져 있어 존재하지 않는 경로로 링크하면 타입 오류가 납니다.

| 주소 범위                                      | 영역   | GNB                                |
| ---------------------------------------------- | ------ | ---------------------------------- |
| `(public)/` 아래 (홈 `/` 전체 공고, 공고 상세) | 공개   | 로그인이면 지원자, 아니면 로그아웃 |
| `(auth)/` 아래 (`/login` 등)                   | 인증   | 로그아웃                           |
| `(applicant)/` 아래 (`/applications` 등)       | 지원자 | 지원자                             |
| `/manage` 아래                                 | 운영진 | 운영진                             |

- 공고는 `postings`로 부르고, 목록 경로는 복수형을 씁니다. 지원자 전체 공고 목록은 홈(`/`)이고 공고 상세는 `/postings/[postingId]`입니다.
- 운영진 모집 화면은 공고 ID 하나로 구분합니다(`/manage/postings/[postingId]/...`). 공고 목록(운영진 홈 `/manage`)과 공고 작성은 공고 ID 없이 헤더에서 고른 단체 기준이고, 공고 ID 없는 `/manage/postings`는 첫 진행 중 공고 상세로, 진행 중 공고가 없으면 운영진 홈으로 이동합니다(결정 기록 017).
- 단체 ID는 URL에 넣지 않고, 헤더에서 고를 때 프론트엔드가 쿠키에 단체 ID만 저장합니다. 역할은 `me.memberships`에서 찾습니다. 현재 단체는 **승인된** 소속 단체 중 쿠키의 단체, 첫 번째 단체 순으로 정하고 승인된 소속에 없는 단체 ID는 건너뜁니다. 심사 중·반려 단체는 헤더 단체 목록에도 넣지 않습니다. 승인된 단체가 없으면 심사 중 단체가 있을 때 심사 대기(`/organizations/pending`), 없을 때 운영진 시작(`/organizations/start`)으로 보냅니다(결정 기록 018).
- 사이드바 + 본문의 2단 화면은 해당 영역의 `layout.tsx`에서 `components/ui/Sidebar/sidebarLayout.tsx`의 `SidebarLayout`으로 구성합니다.

공개 영역은 브라우저에서 `me`를 조회해 성공하면 지원자 GNB, 조회 중이거나 실패하면 로그아웃 GNB를 보여 줍니다. 나머지 영역은 인증이 정해지기 전까지 GNB 상태를 주소로만 구분합니다. 임시 동작이므로 인증과 모드 저장 방식이 정해지면 다시 정합니다.

- 로그인은 `/login`에서 `POST /auth/login`으로 하고, 성공하면 항상 지원자 홈(`/`)으로 새로고침 이동합니다. 로그인·로그아웃·`me`는 MSW 없이 개발 서버로 보내고, 로컬에서 쿠키를 받으려면 `NEXT_PUBLIC_API_PROXY`가 필요합니다.
- 로그아웃은 GNB 프로필 메뉴와 계정 설정 모두 로그아웃 API를 호출한 뒤 홈(`/`)으로 새로고침 이동하고, 이동한 홈에서 완료 토스트를 한 번 보여 줍니다.
- 지원자·운영진 영역은 layout의 `LoginRequired`가 `me`의 인증 오류(`COMMON_401`, `AUTH_003`)를 받으면 화면을 그리지 않고 로그인 화면(`/login`)으로 보냅니다.
- 회원가입은 `/signup` 한 화면에서 휴대폰 인증 → 학교 메일 인증 → 기본정보 순서로 진행합니다. 가입(`POST /auth/signup`)은 로그인 쿠키를 주지 않아 같은 번호·비밀번호로 로그인한 뒤 가입 환영 화면(`/signup/welcome`, 지원자 영역)으로 새로고침 이동합니다. 휴대폰 인증(`requestPhoneVerification`·`verifyPhone`), 학교 검색·메일 인증, 프로필 사진 업로드(`/api/files/presigned-url/signup-profile-image`), 가입은 모두 로그인 없이 개발 서버로 보냅니다.
- 회원가입 화면은 다른 화면에 다녀오면 Cache Components가 남겨 둔 입력값까지 지우고 처음부터 시작합니다.
- 모드 전환은 지원자에서 `/manage`, 운영진에서 홈(`/`)으로 이동만 합니다.
- 마이페이지는 들어온 모드의 GNB를 유지하도록 `/mypage`(지원자)와 `/manage/mypage`(운영진) 두 경로에서 같은 화면 컴포넌트를 `mode`로 나눠 씁니다. 소속 단체는 운영진 경로에서만 보입니다.

## API 호출은 한 곳의 클라이언트를 거칩니다

base URL, 인증 토큰, 에러 처리를 컴포넌트마다 따로 작성하지 않고, 공용 API 클라이언트 하나를 통해 호출합니다.

| 파일                       | 역할                                                                             |
| -------------------------- | -------------------------------------------------------------------------------- |
| `src/lib/graphqlClient.ts` | `requestGraphQL`. 엔드포인트·쿠키 전송·토큰 재발급 후 재요청을 한곳에서 처리     |
| `src/lib/apiError.ts`      | `ApiError`와 GraphQL·REST 에러 응답을 `ApiError`로 바꾸는 변환                   |
| `schema.graphql`           | `pnpm schema:pull`로 받은 개발 서버 스키마(introspection). 직접 고치지 않음      |
| `schema.pending.graphql`   | 서버에 아직 없는 query·mutation의 명세 기준 임시 정의. 응답은 MSW로 대신         |
| `src/gql/`                 | `pnpm codegen`이 만드는 타입과 문서 상수. 직접 고치지 않고 생성 결과를 함께 커밋 |
| `graphql.config.yml`       | 에디터 GraphQL 확장의 스키마·문서 위치. `.graphql` 문서 자동완성·필드 검사용     |

- 엔드포인트는 `NEXT_PUBLIC_GRAPHQL_ENDPOINT`(절대 주소)에서 읽습니다. 값이 없으면 import 시점이 아니라 첫 요청에서 에러를 던집니다.
- 실서버 로그인 쿠키는 `SameSite=Lax`라 `localhost`에서 다른 사이트로 보내면 저장되지 않습니다. 로컬에서 실서버로 로그인하려면 `NEXT_PUBLIC_API_PROXY=enabled`를 두어, 브라우저 요청은 같은 주소(`/graphql`·`/auth/*`·`/api/*`)로 보내고 `next.config.ts`의 rewrites가 엔드포인트 서버로 전달하게 합니다. 서버 요청과 배포는 이 값 없이 엔드포인트로 바로 보냅니다.
- `NEXT_PUBLIC_MOCK_ROLE`에 값이 있으면 GraphQL·REST 요청에 `X-Mock-Role` 헤더를 붙입니다. 개발 서버의 인증 우회(`AUTH_BYPASS_ENABLED`)가 쿠키 없는 요청을 이 역할의 개발용 회원(`OPERATOR`는 단체 1 대표)으로 인증합니다. 값을 비워도 서버 기본값인 `APPLICANT`로 인증되므로 개발 서버에서는 비로그인 상태가 나오지 않습니다. 연동·시연용이며, 쿠키가 있으면 쿠키가 우선합니다. 실제 로그인 흐름은 값을 비우고 `/login`으로 로그인해 확인합니다.
- 서버가 준 업로드 이미지(presigned URL)는 `next/image`에 `unoptimized`를 붙여 S3에서 바로 받습니다. 조회마다 서명이 바뀌어 Vercel 최적화 캐시를 재사용하지 못하고, 그 때문에 Hobby 이미지 변환 한도를 넘겨 402로 막힌 적이 있습니다. 원격 호스트를 `images.remotePatterns`에 두지 않아, `unoptimized` 없이 원격 이미지를 쓰면 오류가 납니다.
- GraphQL 에러는 HTTP 200으로 오므로 상태 코드가 아니라 `errors[].extensions.code`로 구분합니다. `requestGraphQL`은 이를 `ApiError`로 바꿔 던집니다.
- `AUTH_002`(access token 만료)를 받으면 쿠키가 있는 브라우저에서만 `POST /auth/reissue`를 한 번 보내고 같은 요청을 다시 보냅니다. 동시에 여러 요청이 만료돼도 재발급은 한 번만 보냅니다.
- 재발급이 `AUTH_004`·`AUTH_005`로 실패하면 로그인 화면(`/login`)으로 이동합니다. 이 두 코드와 재발급 뒤에도 남은 `AUTH_002`는 query에서 다시 시도하지 않습니다.
- query·mutation은 `features/<도메인>/api/query.graphql`에 작성하고, `pnpm codegen`으로 타입과 문서 상수(`<operation 이름>Document`)를 다시 만듭니다. API 함수는 `@/gql/graphql`에서 문서 상수를 가져와 `requestGraphQL`로 요청합니다.

## 공용 코드는 도메인을 모릅니다

Button, Modal 같은 기본 UI와 날짜 포맷 같은 유틸은 "공고"나 "지원서"를 몰라야 합니다. 도메인 코드가 공용 코드를 가져다 쓰고, 그 반대는 하지 않습니다.

```text
src/
├── components/ui/   # 기본 UI. 컴포넌트 폴더마다 컴포넌트와 스토리만 둠, 테스트는 ui/__tests__/
├── gql/             # codegen 생성 결과. 직접 수정하지 않음
├── hooks/           # 도메인을 모르는 공용 hook과 테스트
├── lib/             # 라이브러리 설정·래퍼
├── mocks/           # MSW 설정. 도메인 handler를 모으는 handler.ts, browser.ts·server.ts, GraphQL link(graphqlApi.ts), 응답 지연(responseDelay.ts)
├── providers/       # 전역 Provider (Query, 토스트, MSW 대기)
└── utils/           # 의존성 없는 순수 함수와 테스트
```

`src/mocks/handler.ts`는 앱 전체의 handler를 한곳에 연결하는 자리라서, 예외적으로 `features/*/mocks/`를 import합니다.

계산 함수는 두 곳 이상에서 쓰거나 분기·경계값이 있어 테스트할 가치가 있을 때만 `utils/`로 뺍니다. 한 컴포넌트만 쓰는 몇 줄짜리 계산은 컴포넌트 파일 위쪽에 둡니다. `utils/`는 기능 하나에 파일 하나로 두고 하위 폴더를 만들지 않습니다. 디자인 값은 컴포넌트에 두고 함수에 인자로 넘깁니다.

## 도메인 코드는 `features/`에 도메인별로 둡니다

```text
src/features/recruitment/
├── api/
│   ├── query.graphql    # 공통 query·mutation 문서 (지원 현황 조회 등)
│   ├── api.ts           # requestGraphQL로 요청하는 API 함수
│   ├── queries.ts       # API 함수를 감싼 TanStack Query hook
│   ├── keys.ts          # query key
│   ├── applicant/       # 지원자 전용 API (지원하기 등), 같은 파일 구조
│   └── organizer/       # 운영진 전용 API (평가하기 등), 같은 파일 구조
├── components/
│   ├── applicationStatusBadge.tsx # 양쪽이 쓰는 컴포넌트
│   ├── applicant/       # 지원자 전용 컴포넌트
│   └── organizer/       # 운영진 전용 컴포넌트
├── hooks/               # 화면 상태·폼·여러 query를 조합하는 hook (query hook은 api/queries.ts)
├── mocks/               # MSW handler와 샘플 데이터
├── schemas/             # 폼 검증 zod 스키마와 폼 값 타입
├── server/              # 서버에서만 실행하는 코드 (쿠키 읽기, 'use server' Server Function)
├── utils/               # 도메인을 아는 순수 함수 (URL 쿼리 변환 등)
├── routes.ts            # 이 도메인 화면 경로를 만드는 함수·상수, 다른 도메인도 import
└── types.ts             # 도메인 안 두 곳 이상에서 쓰는 타입
```

공고와 모집은 다른 도메인입니다. 공고 탐색·스크랩·UP·공고 등록처럼 공고 데이터와 노출은 `features/posting/`, 지원 이후의 지원자 관리·평가·면접·선발은 `features/recruitment/`에 둡니다.

도메인의 컴포넌트·`utils/`·`schemas/`는 다른 도메인에서 import하지 않습니다. 공고와 지원서처럼 데이터가 이어져 있으므로 다른 도메인의 `api/`·`types.ts`(나눈 경우 `types/`)·`routes.ts`·`hooks/`·`server/`·`mocks/`는 import할 수 있습니다. 두 도메인이 같이 쓰는 컴포넌트가 도메인 값을 몇 개만 알면 그 값을 props로 받게 바꿔 `components/ui/`로 올립니다. 예외는 GNB·운영진 LNB처럼 여러 도메인을 조립하는 화면 틀과 recruitment의 `ApplicationAnswerStep`과 그 폼 값(`applicationAnswerSchema`, posting 공고 미리보기에서 사용)뿐입니다. 이 경계와 공용 코드의 `features` import 금지는 ESLint `import/no-restricted-paths`가 검사합니다.

지원자·운영진 구분은 `api/`와 `components/` 안에서만 합니다. 위 구조는 양쪽 코드가 모두 있을 때의 모습입니다. 폴더와 파일은 실제 코드가 생길 때 만들고, 한쪽 역할의 코드만 있는 동안은 `applicant/`·`organizer/` 없이 `api/`·`components/` 바로 아래에 둡니다.

`components/` 안에서는 함께 바뀌는 화면·영역 단위로 camelCase 폴더를 만들어 묶습니다. 폴더 이름은 그 영역의 진입 컴포넌트 이름을 따르고, 하위 컴포넌트·테스트·스토리를 같은 폴더에 둡니다. 컴포넌트 폴더에는 계산 함수 파일을 두지 않고, 따로 뺄 계산은 `utils/`에 둡니다.

타입은 컴포넌트 props와 그 컴포넌트만 쓰는 타입이면 컴포넌트 파일에, 도메인 안 두 곳 이상 또는 `utils/`·`hooks/`에서 쓰면 `types.ts`에 둡니다. `utils/`·`hooks/`가 컴포넌트 파일에서 타입을 가져오지 않게 합니다. 서버 응답·입력 타입은 `@/gql/graphql`을 그대로 쓰고 `types.ts`에 다시 선언하지 않습니다. `types.ts`가 300줄을 넘으면 `types/<기능>.ts`로 나눕니다. 역할 폴더가 생기면 그 안에서 같은 방식으로 묶습니다.

```text
src/features/recruitment/components/
├── documentReview/   # 서류 평가 목록 (documentReviewContent가 진입)
├── documentResult/   # 서류 평가 취합 (documentResultContent가 진입)
├── recruitmentBoard/ # 모집 관리 목록 공통 툴바·검색·페이지네이션
├── recruitmentNav/   # 모집 관리 LNB (recruitmentNav가 진입)
└── resultTable/      # 평가 결과 취합 표·평가자 의견 막대
```

| 코드                                     | 위치                 |
| ---------------------------------------- | -------------------- |
| 라우트 파일(`page.tsx`, `layout.tsx` 등) | `app/`               |
| 도메인을 아는 컴포넌트·API·hook·타입     | `features/<도메인>/` |
| 도메인을 모르는 기본 UI                  | `components/ui/`     |

- 도메인을 아는 컴포넌트는 한 화면에서만 쓰더라도 `features/`에 둡니다. route 옆에 `_components/`를 만들지 않습니다.
- `features/`의 스토리와 테스트는 대상 파일 옆에 둡니다.
- `components/ui/`는 `features/`·`@/gql`을 import하지 않고 도메인 값을 props로만 받습니다. `JobCard`, `Gnb`처럼 문구에 도메인 단어가 있어도 이 조건을 지키면 `components/ui/`에 둡니다.

## 전역 스타일은 바뀌는 이유에 따라 나눕니다

```text
src/app/globals.css      # 진입점. Tailwind와 아래 파일을 import
src/styles/
├── tokens.css           # Figma 디자인 토큰(색상·간격·반경·텍스트·layout)
├── utilities.css        # 커스텀 Tailwind 유틸리티
└── fonts/               # Pretendard 동적 subset CSS·파일과 라이선스(결정 기록 020)
```

Figma 디자인 시스템이 바뀌면 `tokens.css`, 화면 구현에 필요한 유틸리티가 생기면 `utilities.css`를 수정합니다. 컴포넌트 전용 스타일은 이 폴더에 두지 않고 Tailwind 클래스로 작성합니다.

## 라이브러리 (2026-10-15 FE 회의)

| 영역        | 결정                  | 사용 기준                                                                             |
| ----------- | --------------------- | ------------------------------------------------------------------------------------- |
| 기본 UI     | shadcn/ui             | 컴포넌트 코드를 저장소에 복사해 Figma 토큰 클래스로 바꿔 사용                         |
| 서버 상태   | TanStack Query        | 브라우저에서 서버 데이터를 읽고 쓰는 화면. 공개 조회는 Server Component 우선          |
| 전역 상태   | 도입하지 않음         | 서버 데이터는 Query 캐시, 화면 간 공유 값은 URL·props 우선. 필요해지면 검토           |
| 폼과 검증   | react-hook-form + zod | 지원서·문항 설정처럼 입력과 검증이 있는 화면                                          |
| HTTP        | graphql-request       | 공용 GraphQL 클라이언트 한 곳에서만 사용. ky 대신 사용(결정 기록 015)                 |
| 실시간 갱신 | 폴링                  | 면접 보드처럼 다른 사람의 변경을 봐야 하는 화면. 방식 변경은 백엔드와 결정            |
| UI 문서     | Storybook             | 공용 UI와 핵심 도메인 컴포넌트. 스토리는 컴포넌트 옆 `*.stories.tsx`                  |
| 서식 편집   | Tiptap                | 공고 내용처럼 제목·굵게·목록 서식을 넣는 입력. 필요한 서식만 켜서 사용(결정 기록 016) |
| API 목킹    | MSW                   | 환경 변수로 켬. 아래 "API 목킹" 참고                                                  |
| 사용 분석   | Mixpanel              | 시연 시나리오 단계·클릭 측정. `src/lib/analytics.ts`로만 호출(결정 기록 019)          |
| E2E 테스트  | Playwright            | `e2e/`. MSW 없이 개발 서버에 요청해 서버 응답 변경 확인(결정 기록 021)                |

설치는 각 라이브러리를 처음 실제로 쓰는 작업에서 합니다.

## API 목킹은 MSW로 합니다

handler 목록 하나를 브라우저, Next 서버, 테스트가 함께 씁니다(결정 기록 014).

| 요청이 나가는 곳 | 설정                   | 시작하는 곳                                                    |
| ---------------- | ---------------------- | -------------------------------------------------------------- |
| 브라우저         | `src/mocks/browser.ts` | `src/providers/mockProvider.tsx` (worker 준비까지 렌더링 대기) |
| Next 서버        | `src/mocks/server.ts`  | `src/instrumentation.ts`의 `register()`                        |
| Vitest           | `src/mocks/server.ts`  | `src/test/setup.ts`                                            |

- `NEXT_PUBLIC_API_MOCKING=enabled`일 때만 켜집니다. 로컬은 `.env.local`, 배포는 Vercel 환경 변수에 둡니다. 빌드할 때 값이 코드에 들어가므로 Vercel 값을 바꾸면 다시 배포해야 합니다.
- 백엔드 API가 배포되기 전까지 Vercel Preview·Production에서도 켜 둡니다. 켜진 동안에는 이미 배포된 API도 MSW 응답으로 바뀌므로, 백엔드 API가 배포되면 Vercel 값을 지워 실제 서버로 전환합니다.
- handler는 도메인의 `features/<도메인>/mocks/`에 작성하고 `src/mocks/handler.ts`에 추가합니다.
- GraphQL handler는 `src/mocks/graphqlApi.ts`의 `graphqlApi.query`·`graphqlApi.mutation`으로 작성합니다. msw v3는 `graphql.link(url)`로 만든 link에서만 handler를 만들 수 있습니다.
- `public/mockServiceWorker.js`는 msw가 만드는 파일이라 직접 고치지 않습니다. msw 버전을 올리면 `pnpm exec msw init`으로 다시 만듭니다.

## 인증 토큰은 httpOnly 쿠키로 받습니다

백엔드가 토큰을 httpOnly 쿠키로 발급하고, 프론트엔드 코드는 토큰을 직접 읽거나 저장하지 않습니다. 쿠키가 정상적으로 오가려면 FE와 BE가 같은 사이트(예: `mozip.kr`, `api.mozip.kr`)로 배포되어야 합니다. 로컬(`localhost`)에서는 이 조건이 드러나지 않으므로 배포 환경에서 따로 확인합니다.

## 공통 원칙

- 기본은 Server Component로 작성하고, 클릭·입력·브라우저 API가 필요한 부분만 `'use client'`로 분리합니다.
- 두 화면 이상에서 같은 이유로 바뀌는 코드만 공용으로 올립니다. 모양이 비슷하다는 이유만으로 미리 묶지 않습니다.
- `loading.tsx`, `error.tsx`, `not-found.tsx`는 실제로 필요한 화면이 생길 때 추가합니다.
