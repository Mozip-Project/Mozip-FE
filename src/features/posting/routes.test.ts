import { describe, expect, it } from 'vitest'
import { parsePostingEditPath } from './routes'

describe('parsePostingEditPath', () => {
  it('편집 주소에서 공고 ID를 읽음', () => {
    expect(parsePostingEditPath('/manage/postings/draft-1/edit')).toBe('draft-1')
  })

  it('편집 주소가 아니면 undefined', () => {
    expect(parsePostingEditPath('/manage/postings/new')).toBeUndefined()
    expect(parsePostingEditPath('/manage/postings/draft-1')).toBeUndefined()
    expect(parsePostingEditPath('/manage/postings/draft-1/edit/extra')).toBeUndefined()
  })
})
