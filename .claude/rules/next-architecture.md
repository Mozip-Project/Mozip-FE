# Next.js 아키텍처

사람이 읽는 구조 설명은 `docs/ARCHITECTURE.md`가 단일 기준입니다. 이 문서는 그중 AI가 작업할 때 지켜야 할 규칙만 정리합니다.

## 구조

| 위치                   | 용도                                                                                 |
| ---------------------- | ------------------------------------------------------------------------------------ |
| `src/app/layout.tsx`   | root layout. `html`·`body`, 전역 metadata·폰트·스타일·Provider                       |
| `src/app/(auth)/`      | 로그인·회원가입                                                                      |
| `src/app/(public)/`    | 로그인 여부와 상관없이 보는 화면(홈 `/` 전체 공고·공고 상세), 로그인 여부로 GNB 선택 |
| `src/app/(applicant)/` | 로그인이 필요한 지원자 영역과 지원자용 layout                                        |
| `src/app/manage/`      | 운영진 영역과 운영진용 layout                                                        |
| `src/components/ui/`   | 기본 UI. 컴포넌트 폴더에는 컴포넌트와 스토리만, 테스트는 `__tests__/`                |
| `src/gql/`             | codegen 생성 결과. 직접 수정하지 않음                                                |
| `src/features/`        | 도메인 코드. 지원자·운영진 구분은 `api/`·`components/` 안에서만                      |
| `src/hooks/`           | 도메인을 모르는 공용 hook과 테스트                                                   |
| `src/lib/`             | 라이브러리 설정·래퍼                                                                 |
| `src/mocks/`           | MSW 설정. 도메인 handler를 모으는 자리라 `features/*/mocks/` import 허용             |
| `src/providers/`       | 전역 Provider                                                                        |
| `src/utils/`           | 도메인을 모르는 순수 함수와 테스트                                                   |

- `app/`은 라우팅만 담당합니다. `page.tsx`는 화면 구성 순서와 데이터 전달만 보여 주고, API 호출·비즈니스 로직·화면 컴포넌트는 `app/` 밖에 둡니다.
- 도메인을 아는 컴포넌트는 한 화면에서만 쓰더라도 `src/features/<도메인>/components/`에 둡니다. route 옆에 `_components/`를 만들지 않습니다.
- 경로 목록은 `src/app/` 폴더 구조로 확인합니다. 영역별 GNB, 경로 이름 규칙, 인증 전 임시 동작은 `docs/ARCHITECTURE.md`의 "라우팅 구조"를 따르고, 새 경로를 추가할 때 문서의 경로 목록을 갱신하지 않습니다.
- route group(`(name)`)은 URL 세그먼트를 만들지 않습니다.
- API 호출은 공용 API 클라이언트 한 곳을 거칩니다. 컴포넌트에서 백엔드 주소로 직접 `fetch`하지 않습니다.
- 도메인을 모르는 공용 코드(기본 UI, 유틸)는 도메인 코드를 import하지 않습니다. `components/ui/`는 도메인 값을 props로만 받으면 문구에 도메인 단어가 있어도 됩니다(`JobCard`, `Gnb`).
- 도메인의 컴포넌트·`utils/`·`schemas/`는 다른 도메인에서 import하지 않습니다. 다른 도메인의 `api/`(query hook·key)·`types.ts`(나눈 경우 `types/`)·`routes.ts`·`hooks/`·`server/`·`mocks/`는 import할 수 있습니다.
- 화면 경로를 만드는 함수·상수는 `utils/`가 아니라 도메인 루트의 `routes.ts`에 둡니다.
- 두 도메인이 같이 쓰는 컴포넌트가 도메인 값을 몇 개만 알면, 그 값을 props로 받게 바꿔 `components/ui/`로 올립니다.
- 예외: GNB·운영진 LNB처럼 여러 도메인을 조립하는 화면 틀, recruitment의 `ApplicationAnswerStep`과 그 폼 값(`applicationAnswerSchema`, posting 공고 미리보기에서 사용). 예외가 늘면 이 목록에 추가하고 도메인 경계를 다시 봅니다.
- 위 도메인 경계와 공용 코드(`components/`·`utils/`·`hooks/`·`lib/`·`providers/`)의 `features` import 금지는 `eslint.config.mjs`의 `import/no-restricted-paths`가 검사합니다. 예외를 추가하면 같은 파일의 예외 블록도 함께 고칩니다.
- 계산 함수는 두 곳 이상에서 쓰거나 분기·경계값이 있어 테스트할 가치가 있을 때만 `utils/`로 뺍니다. 도메인을 모르면 `src/utils/`, 알면 `features/<도메인>/utils/`에 두고, 한 컴포넌트만 쓰는 몇 줄짜리 계산은 컴포넌트 파일 위쪽에 둡니다. 디자인 값은 컴포넌트에서 인자로 넘깁니다.
- `utils/`는 기능 하나에 파일 하나로 두고 하위 폴더를 만들지 않습니다. 같은 기능의 작은 파일은 한 파일로 합칩니다.
- 타입은 컴포넌트 props와 그 컴포넌트만 쓰는 타입이면 컴포넌트 파일에, 도메인 안 두 곳 이상 또는 `utils/`·`hooks/`에서 쓰면 `features/<도메인>/types.ts`에 둡니다. `utils/`·`hooks/`는 컴포넌트 파일에서 타입을 import하지 않습니다. 서버 타입은 `@/gql/graphql`을 그대로 쓰고, `types.ts`가 300줄을 넘으면 `types/<기능>.ts`로 나눕니다.

## 운영진 경로

- 운영진 모집 화면은 공고 ID 하나로 구분합니다(`/manage/postings/[postingId]/...`). 모집 ID를 따로 만들지 않습니다.
- 단체 ID는 URL에 넣지 않고 쿠키에 저장한 헤더 선택 값을 씁니다. 근거는 결정 기록 017입니다.

## Server·Client 경계

- page와 layout은 Server Component를 기본으로 합니다.
- 이벤트, state, effect, 브라우저 API가 필요한 가장 안쪽 컴포넌트에만 `'use client'`를 둡니다.
- Server Component에서 Client Component로 넘기는 props는 직렬화 가능한 데이터여야 합니다. 함수·클래스 인스턴스를 경계 너머로 전달하지 않습니다.
- Provider는 서로 떨어진 화면이 같은 상태를 실제로 공유할 때만 추가하고, 필요한 만큼 트리 안쪽에 둡니다.

## 영역별 layout과 권한

- 공개, 지원자, 운영진, 인증 영역은 각자의 `layout.tsx`에서 헤더·내비게이션을 관리합니다. root layout에 영역별 UI를 넣지 않습니다.
- 운영진 영역은 인증이 필요합니다. 인증 방식이 정해지기 전에는 접근 제어를 임의로 구현하지 않고 TODO로 보고합니다.
- 운영진 전용 코드가 지원자 화면 번들에 섞이지 않게 import 범위를 유지합니다.

## 라우트 파일

- `loading.tsx`, `error.tsx`, `not-found.tsx`는 실제 사용자 복구 흐름이 필요할 때 추가합니다.
- 내부 이동은 `next/link`와 `next/navigation`을 사용합니다. `next/router`, `next/document`는 사용하지 않습니다.
- `typedRoutes`가 켜져 있어 존재하지 않는 경로로 `Link`하면 타입 오류가 납니다. 경로를 문자열로 조합하기 전에 실제 route를 확인합니다.
- Next.js 16 API가 학습 데이터와 다를 수 있으므로 낯선 API는 `node_modules/next/dist/docs/`에서 확인합니다.
