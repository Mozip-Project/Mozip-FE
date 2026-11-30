import { describe, expect, it } from 'vitest'
import { getApplicantOpinionsHref, parseDocumentResultQuery } from './documentResultQuery'

describe('getApplicantOpinionsHref', () => {
  it('취합에서 보던 조건을 운영진 의견 주소에 그대로 실음', () => {
    const query = parseDocumentResultQuery(
      new URLSearchParams('status=hold&position=design&sort=nameAsc&q=김&page=2'),
    )

    expect(getApplicantOpinionsHref('posting-1', 'application-1', query)).toBe(
      '/manage/postings/posting-1/documents/summary/application-1?status=hold&position=design&sort=nameAsc&q=%EA%B9%80&page=2',
    )
  })

  it('기본 조건이면 주소에 조건을 붙이지 않음', () => {
    expect(
      getApplicantOpinionsHref('posting-1', 'application-1', parseDocumentResultQuery({})),
    ).toBe('/manage/postings/posting-1/documents/summary/application-1')
  })
})
