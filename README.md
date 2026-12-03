# MOZIP. Frontend

<a href="https://www.mo-zip.com">
  <img src="https://img.shields.io/badge/🔗%20서비스%20바로가기-MOZIP.-4F46E5?style=for-the-badge" alt="서비스 바로가기" />
</a>

> 공고 탐색부터 최종 선발까지, 동아리·학회·학생회 모집을 한곳에서

<img width="1920" alt="MOZIP. 커버" src=".github/assets/cover.png" />

#### 지원자는 공고를 찾고 지원하며, 운영진은 같은 데이터로 서류·면접 평가와 선발까지 이어서 관리하는 통합 모집 플랫폼입니다.

<br/>

## 목차

- [주요 기능](#-주요-기능)
- [기술 스택](#-기술-스택)
- [디렉토리 구조](#-디렉토리-구조)
- [로컬 실행](#-로컬-실행)
- [팀원](#-팀원)

## ✨ 주요 기능

### 🙋 지원자

#### 🔎 공고 탐색

<img src=".github/assets/posting-explore.png" alt="공고 탐색" width="800" />

- 동아리·학회·학생회 공고를 한곳에서 탐색하고 상세 확인

#### ✍️ 지원서 작성

<img src=".github/assets/application-write.png" alt="지원서 작성" width="800" />

- 포지션별 문항에 답변하고 파일 첨부

#### 📋 지원 현황·마이페이지

<img src=".github/assets/my-applications.png" alt="지원 현황" width="800" />

- 지원한 공고의 진행 단계와 결과 확인

### 🧑‍💼 운영진

#### 📝 공고 작성

<img src=".github/assets/posting-create.png" alt="공고 작성" width="800" />

- 면접 여부에 따른 단계별 공고 작성, 포지션별 지원 문항 설정

#### 👥 서류 평가

<img src=".github/assets/document-evaluation.png" alt="서류 평가" width="800" />

- 운영진별 평가 의견 취합, 서류·최종 결과 관리

#### 🗓️ 면접 타임테이블

<img src=".github/assets/interview-timetable.png" alt="면접 타임테이블" width="800" />

- 면접 가능 시간 기반 타임테이블 구성

<br/>

## 🔧 기술 스택

| 분류                | 스택                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Framework**       | ![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white) ![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)                                                                                                                                                                                                                                                |
| **Language**        | ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)                                                                                                                                                                                                                                                                                                                                                   |
| **Styling / UI**    | ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white) ![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-000000?style=for-the-badge&logo=shadcnui&logoColor=white)                                                                                                                                                                                                                           |
| **Data Fetching**   | ![GraphQL](https://img.shields.io/badge/GraphQL-E10098?style=for-the-badge&logo=graphql&logoColor=white) ![TanStack Query](https://img.shields.io/badge/TanStack_Query-FF4154?style=for-the-badge&logo=reactquery&logoColor=white) ![GraphQL Codegen](https://img.shields.io/badge/GraphQL_Codegen-E10098?style=for-the-badge&logo=graphql&logoColor=white)                                                                                                         |
| **Form**            | ![React Hook Form](https://img.shields.io/badge/React_Hook_Form-EC5990?style=for-the-badge&logo=reacthookform&logoColor=white) ![Zod](https://img.shields.io/badge/Zod-3E67B1?style=for-the-badge&logo=zod&logoColor=white) ![Tiptap](https://img.shields.io/badge/Tiptap-000000?style=for-the-badge&logo=tiptap&logoColor=white)                                                                                                                                   |
| **API Mocking**     | ![MSW](https://img.shields.io/badge/MSW-FF6A33?style=for-the-badge&logo=mockserviceworker&logoColor=white)                                                                                                                                                                                                                                                                                                                                                          |
| **Testing**         | ![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white) ![Testing Library](https://img.shields.io/badge/Testing_Library-E33332?style=for-the-badge&logo=testinglibrary&logoColor=white) ![Storybook](https://img.shields.io/badge/Storybook-FF4785?style=for-the-badge&logo=storybook&logoColor=white) ![Chromatic](https://img.shields.io/badge/Chromatic-FC521F?style=for-the-badge&logo=chromatic&logoColor=white) |
| **Code Quality**    | ![ESLint](https://img.shields.io/badge/ESLint-4B32C3?style=for-the-badge&logo=eslint&logoColor=white) ![Prettier](https://img.shields.io/badge/Prettier-F7B93E?style=for-the-badge&logo=prettier&logoColor=black) ![Husky](https://img.shields.io/badge/Husky-000000?style=for-the-badge&logoColor=white)                                                                                                                                                           |
| **Package Manager** | ![pnpm](https://img.shields.io/badge/pnpm-F69220?style=for-the-badge&logo=pnpm&logoColor=white)                                                                                                                                                                                                                                                                                                                                                                     |
| **Deploy**          | ![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)                                                                                                                                                                                                                                                                                                                                                               |
| **Collaboration**   | ![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white) ![Figma](https://img.shields.io/badge/Figma-F24E1E?style=for-the-badge&logo=figma&logoColor=white) ![Notion](https://img.shields.io/badge/Notion-000000?style=for-the-badge&logo=notion&logoColor=white) ![CodeRabbit](https://img.shields.io/badge/CodeRabbit-FF570A?style=for-the-badge&logoColor=white)                                                    |

## 🏗 디렉토리 구조

App Router의 route group으로 공개·지원자·운영진·인증 영역을 나누고, 화면 코드는 도메인 단위(`features/`)로 모았습니다.

```
src/
├── app/                  # 라우팅만 담당
│   ├── (public)/         # 홈(전체 공고)·공고 상세
│   ├── (auth)/           # 로그인·회원가입
│   ├── (applicant)/      # 지원자 영역
│   └── manage/           # 운영진 영역
├── features/             # 도메인 코드 (api·components·hooks·mocks)
│   ├── account/
│   ├── auth/
│   ├── organization/
│   ├── posting/
│   ├── recruitment/
│   └── notification/
├── components/ui/        # 공용 UI (shadcn/ui 기반)
├── gql/                  # GraphQL Codegen 생성 타입
├── lib/                  # GraphQL 클라이언트 등 라이브러리 설정
├── mocks/                # MSW handler 모음
├── providers/            # 전역 Provider
├── hooks/ · utils/       # 도메인을 모르는 공용 코드
```

## 🚀 로컬 실행

```bash
pnpm install
cp .env.example .env.local   # 환경 변수 채우기
pnpm dev
```

| 명령어            | 설명              |
| ----------------- | ----------------- |
| `pnpm dev`        | 개발 서버         |
| `pnpm build`      | 프로덕션 빌드     |
| `pnpm lint`       | ESLint 검사       |
| `pnpm type-check` | 타입 검사         |
| `pnpm test`       | Vitest            |
| `pnpm storybook`  | Storybook (6006)  |
| `pnpm codegen`    | GraphQL 타입 생성 |

## 👨‍👩‍👧‍👦 팀원

| <img src="https://github.com/ByeongJu0411.png" width="120" /> | <img src="https://github.com/wlsldm.png" width="120" /> |
| :-----------------------------------------------------------: | :-----------------------------------------------------: |
|           [전병주](https://github.com/ByeongJu0411)           |           [조수진](https://github.com/wlsldm)           |
|                           Frontend                            |                        Frontend                         |
