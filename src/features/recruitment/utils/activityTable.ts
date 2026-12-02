import { z } from 'zod'
import {
  ACTIVITY_QUESTION_COLUMN_TITLE,
  ACTIVITY_QUESTION_COLUMNS,
  type ActivityQuestionColumn,
} from '@/features/posting/types'
import type { Activity } from '@/features/recruitment/types'

// 서버 TABLE 답변은 행 배열 JSON
const TABLE_CONTENT_SCHEMA = z.array(z.array(z.string()))

// 아는 열 이름만, 순서는 공고 작성이 저장한 순서
function toActivityColumns(columnTitles: readonly string[] | null | undefined) {
  return ACTIVITY_QUESTION_COLUMNS.filter((column) =>
    columnTitles?.includes(ACTIVITY_QUESTION_COLUMN_TITLE[column]),
  )
}

// 서버가 행 칸 수를 열 수와 비교, 모두 빈 행은 제외
function toActivityTableContent(
  activities: readonly Activity[],
  columns: readonly ActivityQuestionColumn[],
) {
  const rows = activities
    .map((activity) => columns.map((column) => activity[column] ?? ''))
    .filter((row) => row.some((value) => value.trim() !== ''))

  return rows.length > 0 ? JSON.stringify(rows) : null
}

// 읽을 수 없는 답변은 빈 목록
function parseActivityTableContent(
  content: string | null | undefined,
  columns: readonly ActivityQuestionColumn[],
): Activity[] {
  if (!content) {
    return []
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(content)
  } catch {
    return []
  }

  const result = TABLE_CONTENT_SCHEMA.safeParse(parsed)
  if (!result.success) {
    return []
  }
  return result.data.map((row) =>
    Object.fromEntries(columns.map((column, index) => [column, row[index] ?? ''])),
  )
}

export { parseActivityTableContent, toActivityColumns, toActivityTableContent }
