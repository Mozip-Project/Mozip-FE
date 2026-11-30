# 도메인 코드는 src/features에 도메인별로 둔다

- 상태: accepted
- 기록일: 2026-10-31

## 맥락

공고, 지원서, 면접 같은 도메인 코드의 위치가 정해져 있지 않아 LNB처럼 도메인을 아는 컴포넌트가 `components/ui/`와 `app/` 아래에 놓여 있었습니다.

## 결정

도메인 코드는 `src/features/<도메인>/`에 둡니다. 안에는 `api/`, `components/`, `hooks/`, `types.ts`를 필요한 만큼 만들고, 지원자·운영진 구분은 `api/`와 `components/` 안에서만 합니다.

- `api/`: 공통 API는 `<도메인>.ts`, 전용 API는 `applicant.ts`·`organizer.ts`
- `components/`: 양쪽이 쓰는 컴포넌트는 바로 아래, 전용 컴포넌트는 `applicant/`·`organizer/`
- 한쪽 역할의 코드만 있는 동안은 역할 폴더 없이 `components/` 바로 아래에 두고, 다른 역할의 코드가 생길 때 나눕니다.
- 도메인을 아는 컴포넌트는 한 화면에서만 쓰더라도 `features/`에 두고, route 옆 `_components/`는 쓰지 않습니다.

## 근거

- 지원자와 운영진이 공고·지원서·면접 데이터를 함께 쓰므로 역할보다 도메인으로 묶는 편이 같이 바뀌는 코드를 가깝게 둘 수 있습니다.
- 타입과 hook은 대부분 양쪽이 같이 쓰고, 실제로 갈리는 부분은 API와 컴포넌트입니다.

## 고려한 대안

- 역할을 맨 위에 두는 구조(`features/<도메인>/{shared,applicant,organizer}`): `shared/`에 코드가 몰리고 폴더가 세 배로 늘어납니다.
- 화면 단위 폴더: 지원자와 운영진이 같은 코드를 쓸 때 둘 곳이 애매합니다.

## 영향 범위

- `src/features/` 아래 모든 도메인 코드
- `docs/ARCHITECTURE.md`, `.claude/rules/next-architecture.md`, `.claude/rules/project-constraints.md`, `.claude/rules/testing.md`, `CLAUDE.md`

## 변경 기록

- 2026-10-31: 모집 관리 LNB를 옮기며 최초 기록
- 2026-11-10: 도메인별 MSW handler와 샘플 데이터 위치로 `mocks/` 추가([014](./014-msw-mocking.md))
- 2026-11-11: 모집 도메인이 커져 공고를 `features/posting/`으로 분리. 공고 탐색·스크랩·UP·공고 등록은 posting, 지원 이후 과정은 recruitment
- 2026-11-17: `api/`를 `query.graphql`·`api.ts`·`queries.ts`·`keys.ts`로 나누고, 역할 전용 API는 `api/applicant/`·`api/organizer/`에 같은 구조로 둠. 서버 데이터 query hook은 `api/queries.ts`, 화면 상태를 조합하는 hook은 `hooks/`. 문서·요청·캐시 코드를 API 단위로 모으기 위해 변경
- 2026-11-30: 계산 함수는 두 곳 이상에서 쓰거나 테스트할 분기가 있을 때만 `utils/`로 빼고, 한 컴포넌트만 쓰는 작은 계산은 컴포넌트 안에 둠. `utils/`는 기능 하나에 파일 하나, 하위 폴더 없음. 모든 계산을 utils로 빼면서 한 곳만 쓰는 몇 줄짜리 파일이 늘어나 변경
- 2026-11-30: 타입은 한 컴포넌트만 쓰면 컴포넌트 파일, 도메인 안 두 곳 이상 또는 `utils/`·`hooks/`가 쓰면 `types.ts`. 서버 타입은 `@/gql/graphql` 그대로, `types.ts`가 300줄을 넘으면 `types/<기능>.ts`로 나눔. utils·hooks가 컴포넌트 파일에서 타입을 가져오는 곳이 생겨 기준을 정함
- 2026-11-30: 도메인의 컴포넌트·utils·schemas는 다른 도메인에서 import하지 않음. api·types·hooks·server·mocks는 허용. 같이 쓰는 컴포넌트는 도메인 값을 props로 빼 `components/ui/`로, 예외는 화면 틀(GNB·운영진 LNB)과 `ApplicationAnswerStep`. 공용 `shared/` 폴더는 코드가 몰려 다시 두지 않음. posting ↔ recruitment가 양쪽으로 컴포넌트·utils를 가져다 쓰기 시작해 정함
- 2026-11-30: 화면 경로 함수·상수는 도메인 루트 `routes.ts`에 두고 다른 도메인 import를 허용. 앱 전체 경로 파일 하나는 화면을 추가할 때마다 같은 파일을 고쳐 충돌이 잦아 택하지 않음
- 2026-11-30: 도메인 배럴 `index.ts`는 두지 않음. 다른 도메인 import 허용 범위는 `import/no-restricted-paths` 린트로 막고, 기존 교차 import를 정리한 뒤 켬
- 2026-11-30: `features/user`(내 정보 API·GNB·로그아웃)와 `features/mypage`(계정 설정 화면)를 `features/account`로 합침. 같은 기능의 API와 화면이 두 폴더로 나뉘고, mypage는 도메인이 아닌 화면 이름이라 변경. 로그인·회원가입은 화면이 생길 때 `features/auth`로 따로 둠
