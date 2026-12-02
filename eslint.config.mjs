import { readdirSync } from 'node:fs'
import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import prettier from 'eslint-config-prettier/flat'
import storybook from 'eslint-plugin-storybook'
import unusedImports from 'eslint-plugin-unused-imports'
import tseslint from 'typescript-eslint'

// 도메인 경계(경로는 basePath 기준이라 실행 위치와 무관): 다른 도메인의 components·utils·schemas import 금지 (api·types·routes·hooks·server·mocks는 허용)
// 새 도메인 폴더도 빠지지 않도록 src/features 폴더에서 읽음, 점으로 시작하는 도구 폴더 제외
const DOMAINS = readdirSync(new URL('./src/features', import.meta.url), { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
  .map((entry) => entry.name)
const DOMAIN_PRIVATE_DIRS = ['components', 'utils', 'schemas']

// allowed: { 'posting/components': ['./organizer/postingStartDialog.tsx'] }처럼 예외 파일에서만 허용할 대상
function getDomainZones(allowed = {}) {
  return DOMAINS.flatMap((target) =>
    DOMAINS.filter((from) => from !== target).flatMap((from) =>
      DOMAIN_PRIVATE_DIRS.map((dir) => ({
        target: `./src/features/${target}`,
        from: `./src/features/${from}/${dir}`,
        except: allowed[`${from}/${dir}`] ?? [],
        message: `다른 도메인의 ${dir}는 import하지 않습니다. 공용이면 components/ui·utils로 올리거나 api·types로 받으세요.`,
      })),
    ),
  )
}

// 도메인을 모르는 공용 코드는 features를 import하지 않음
const SHARED_CODE_ZONE = {
  target: ['./src/components', './src/utils', './src/hooks', './src/lib', './src/providers'],
  from: './src/features',
  message: '도메인을 모르는 공용 코드는 features를 import하지 않습니다.',
}

const eslintConfig = defineConfig([
  // 1. Next.js 공식 규칙 (React, Hooks, 접근성, import 플러그인 포함)
  ...nextVitals,
  ...nextTs,

  // 2. 모든 JS/TS 파일에 적용하는 공통 규칙
  {
    files: ['**/*.{js,mjs,cjs,ts,tsx}'],
    plugins: {
      'unused-imports': unusedImports,
    },
    rules: {
      // 기본 문법
      'prefer-const': 'error',
      'no-var': 'error',
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'no-implicit-coercion': 'error',

      // 안 쓰는 import·변수 (_로 시작하면 예외)
      '@typescript-eslint/no-unused-vars': 'off',
      'unused-imports/no-unused-imports': 'error',
      'unused-imports/no-unused-vars': [
        'error',
        {
          vars: 'all',
          varsIgnorePattern: '^_',
          args: 'after-used',
          argsIgnorePattern: '^_',
          ignoreRestSiblings: true,
        },
      ],

      // import 정리
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],
      'import/no-duplicates': ['error', { 'prefer-inline': true }],
      'import/no-cycle': 'error',
      'import/order': [
        'error',
        {
          groups: ['builtin', 'external', 'internal', ['parent', 'sibling', 'index'], 'type'],
          pathGroups: [{ pattern: '@/**', group: 'internal', position: 'before' }],
          pathGroupsExcludedImportTypes: ['builtin'],
          alphabetize: { order: 'asc', caseInsensitive: true },
          'newlines-between': 'never',
        },
      ],

      // Pages Router 전용 API 사용 금지
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'next/router',
              message: 'App Router에서는 next/navigation을 사용하세요.',
            },
            {
              name: 'next/document',
              message: 'App Router에서는 layout.tsx와 metadata API를 사용하세요.',
            },
          ],
        },
      ],
    },
  },

  // named export는 파일 끝 export { }로 통일 (라우트 파일·stories는 형식상 예외)
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/app/**', '**/*.stories.tsx'],
    rules: {
      'import/exports-last': 'error',
      'import/group-exports': 'error',
    },
  },

  // 도메인 경계 (docs/ARCHITECTURE.md, .claude/rules/next-architecture.md)
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'import/no-restricted-paths': [
        'error',
        { basePath: import.meta.dirname, zones: [...getDomainZones(), SHARED_CODE_ZONE] },
      ],
    },
  },
  // 문서에 적은 예외: 여러 도메인을 조립하는 GNB·운영진 LNB, 공고 미리보기의 지원서 단계
  {
    files: ['src/features/account/components/gnb/**/*.tsx'],
    rules: {
      'import/no-restricted-paths': [
        'error',
        {
          basePath: import.meta.dirname,
          zones: getDomainZones({
            'notification/components': ['./notificationPanel'],
            'organization/components': ['./organizationSwitcher'],
          }),
        },
      ],
    },
  },
  {
    files: ['src/features/recruitment/components/organizer/recruitmentNav/**/*.tsx'],
    rules: {
      'import/no-restricted-paths': [
        'error',
        {
          basePath: import.meta.dirname,
          zones: getDomainZones({ 'posting/components': ['./organizer/postingStartDialog.tsx'] }),
        },
      ],
    },
  },
  {
    files: ['src/features/posting/components/organizer/postingPreview/**/*.tsx'],
    rules: {
      'import/no-restricted-paths': [
        'error',
        {
          basePath: import.meta.dirname,
          zones: getDomainZones({
            'recruitment/components': ['./applicant/applicationForm/applicationAnswerStep'],
            'recruitment/schemas': ['./applicationAnswerSchema.ts'],
          }),
        },
      ],
    },
  },

  // 3. src 안의 TS 파일: 타입 정보를 사용하는 더 깊은 검사
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // recommendedTypeChecked가 다시 켜는 규칙 끄기 (unused-imports가 대신 검사)
      '@typescript-eslint/no-unused-vars': 'off',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/no-misused-promises': [
        'error',
        { checksVoidReturn: { attributes: false } },
      ],
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      'no-console': ['error', { allow: ['error', 'warn'] }],
    },
  },

  // 4. Storybook 스토리 파일 규칙
  ...storybook.configs['flat/recommended'],

  // 5. Prettier와 겹치는 포맷 규칙 끄기 (항상 마지막)
  prettier,

  // 6. prettier가 끄는 규칙 중 다시 켤 것 (if문 중괄호 필수)
  {
    rules: {
      curly: ['error', 'all'],
    },
  },

  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'coverage/**',
    'next-env.d.ts',
    'public/mockServiceWorker.js',
    'src/gql/**',
  ]),
])

export default eslintConfig
