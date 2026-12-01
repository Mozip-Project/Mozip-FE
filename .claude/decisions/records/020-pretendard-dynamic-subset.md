# Pretendard는 동적 subset을 직접 @font-face로 불러온다

- 상태: accepted
- 기록일: 2026-12-01

## 맥락

Pretendard 가변 폰트 원본(`PretendardVariable.woff2`, 2.0MB) 하나를 `next/font/local`로 불러와 모든 페이지에서 preload했습니다. 첫 방문 때 다른 자원과 함께 2MB를 받아 무거웠습니다.

## 결정

- Pretendard 1.3.9가 제공하는 동적 subset(가변 폰트 92개 조각과 `pretendardvariable-dynamic-subset.css`)을 `src/styles/fonts/`에 두고 `globals.css`에서 import합니다. 브라우저는 페이지에 나온 글자의 `unicode-range` 조각만 받습니다.
- 폰트에 한해 `next/font` 대신 직접 `@font-face`를 씁니다. 다른 폰트는 계속 `next/font`로 로드합니다.
- 배포 CSS는 원본 그대로 두고 Prettier 검사에서 제외합니다. 버전을 올릴 때는 CSS와 조각 파일을 함께 교체합니다.

## 근거

- `next/font/local`의 `src` 배열은 파일별 `unicode-range`를 지정할 수 없어 동적 subset을 표현할 수 없습니다.
- 모든 글자를 지원하면서 받는 양이 가장 적습니다.

## 고려한 대안

- 정적 subset(KS X 1001 2,350자, 굵기 4개 약 1.07MB): `next/font`를 유지하지만, 이름·공고 제목처럼 사용자가 입력한 글의 드문 글자가 시스템 폰트로 보입니다.
- 외부 CDN: 외부 호스트 의존과 사용자 접속 정보 전달이 생깁니다.
- `pretendard` 패키지를 의존성으로 설치해 import: 저장소 파일은 줄지만 의존성이 추가됩니다. 팀이 파일 커밋을 택했습니다.

## 영향 범위

- `src/styles/fonts/`, `src/app/globals.css`, `src/styles/tokens.css`(`--font-sans`), `.storybook/preview.tsx`, `.prettierignore`
- preload와 `next/font`의 대체 폰트 크기 보정이 없어, 첫 로드 때 시스템 폰트에서 바뀌며 글자 폭이 달라질 수 있습니다.
