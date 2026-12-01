import type { Route } from 'next'

const POSTING_CREATE_PATH = '/manage/postings/new' satisfies Route

const INTERVIEW_SEARCH_PARAM = 'interview'

// typedRoutes는 리터럴만 검사, Next 문서 안내대로 Route 단언
function getPostingDetailPath(postingId: string) {
  return `/postings/${postingId}` as Route
}

function getPostingApplyPath(postingId: string) {
  return `/postings/${postingId}/apply` as Route
}

// 내 지원에서 여는 공고 상세
function getApplicationPostingDetailPath(postingId: string) {
  return `/applications/postings/${postingId}` as Route
}

function getPostingManageDetailPath(postingId: string) {
  return `/manage/postings/${postingId}` as Route
}

function getNewPostingPath(hasInterview: boolean) {
  return `${POSTING_CREATE_PATH}?${INTERVIEW_SEARCH_PARAM}=${hasInterview}` as Route
}

// 저장된 작성 중 공고를 이어서 작성하는 주소
function getPostingEditPath(postingId: string) {
  return `/manage/postings/${postingId}/edit` as Route
}

const POSTING_EDIT_PATH_PATTERN = /^\/manage\/postings\/([^/]+)\/edit$/

// 첫 저장은 주소만 편집 주소로 바꿔 라우트 params에 공고 ID가 없어 주소에서 읽음
function parsePostingEditPath(pathname: string) {
  return POSTING_EDIT_PATH_PATTERN.exec(pathname)?.[1]
}

function parseHasInterview(value: string | string[] | undefined) {
  if (value === 'true') {
    return true
  }
  if (value === 'false') {
    return false
  }
  return null
}

export {
  getApplicationPostingDetailPath,
  getNewPostingPath,
  getPostingApplyPath,
  getPostingDetailPath,
  getPostingEditPath,
  getPostingManageDetailPath,
  INTERVIEW_SEARCH_PARAM,
  parseHasInterview,
  parsePostingEditPath,
  POSTING_CREATE_PATH,
}
