// 모든 operation을 schema.pending.graphql 없이 개발 서버 스키마(schema.graphql)로만 검사
// 불일치는 아직 pending·MSW에 기대는 operation이라 실패해도 종료 코드는 0
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  buildSchema,
  Kind,
  KnownDirectivesRule,
  NoUnusedFragmentsRule,
  NoUnusedVariablesRule,
  parse,
  specifiedRules,
  validate,
  visit,
} from 'graphql'

const SCHEMA_PATH = 'schema.graphql'
const DOCUMENTS_ROOT = 'src/features'
// codegen이 빼는 규칙과 같게 맞춰 스키마 불일치만 FAIL로 표시
const CODEGEN_SKIPPED_RULES = [NoUnusedFragmentsRule, NoUnusedVariablesRule, KnownDirectivesRule]
const VALIDATION_RULES = specifiedRules.filter((rule) => !CODEGEN_SKIPPED_RULES.includes(rule))

const documentPaths = readdirSync(DOCUMENTS_ROOT, { recursive: true })
  .map((path) => join(DOCUMENTS_ROOT, path))
  .filter((path) => path.includes('/api/') && path.endsWith('.graphql'))
  .toSorted()

// 실행 위치나 폴더 이름이 달라 하나도 못 찾으면 통과로 보이지 않게 중단
if (documentPaths.length === 0) {
  console.error(`${DOCUMENTS_ROOT} 아래 api/*.graphql 문서를 찾지 못함, 저장소 루트에서 실행 필요`)
  process.exit(1)
}

const schema = buildSchema(readFileSync(SCHEMA_PATH, 'utf8'))
const documents = documentPaths.map((path) => ({
  path,
  definitions: parse(readFileSync(path, 'utf8'), { noLocation: true }).definitions,
}))

// fragment는 다른 파일에 있어도 쓰므로 전체에서 이름으로 찾음
const fragments = new Map(
  documents
    .flatMap(({ definitions }) => definitions)
    .filter((definition) => definition.kind === Kind.FRAGMENT_DEFINITION)
    .map((fragment) => [fragment.name.value, fragment]),
)

function collectFragments(node, used = new Set()) {
  visit(node, {
    FragmentSpread(spread) {
      const name = spread.name.value
      const fragment = fragments.get(name)
      if (!used.has(name) && fragment) {
        used.add(name)
        collectFragments(fragment, used)
      }
    },
  })
  return used
}

let passCount = 0
let failCount = 0

for (const { path, definitions } of documents) {
  const operations = definitions.filter(
    (definition) => definition.kind === Kind.OPERATION_DEFINITION,
  )
  for (const operation of operations) {
    const usedFragments = [...collectFragments(operation)].map((name) => fragments.get(name))
    const errors = validate(
      schema,
      { kind: Kind.DOCUMENT, definitions: [operation, ...usedFragments] },
      VALIDATION_RULES,
    )
    const name = operation.name?.value ?? '(이름 없음)'

    if (errors.length === 0) {
      passCount += 1
      console.log(`OK    ${name}`)
      continue
    }
    failCount += 1
    console.log(`FAIL  ${name}  (${path})`)
    errors.forEach((error) => console.log(`        - ${error.message}`))
  }
}

console.log(`\n통과 ${passCount} / 불일치 ${failCount}`)
