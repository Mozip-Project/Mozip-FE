import { redirect } from 'next/navigation'
import { getSavedOrganizationId } from '@/features/organization/server/currentOrganizationCookie'
import { INTERVIEW_SEARCH_PARAM, parseHasInterview } from '@/features/posting/routes'
import { EMPTY_POSTING_CREATE } from '@/features/posting/schemas/postingCreateValues'
import { PostingCreateNewForm } from './postingCreateNewForm'

type PostingCreateContentProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

// 쿠키는 요청 시점 값이라 호출부에서 Suspense로 감싸야 함(cacheComponents)
async function PostingCreateContent({ searchParams }: PostingCreateContentProps) {
  const [resolvedSearchParams, savedOrganizationId] = await Promise.all([
    searchParams,
    getSavedOrganizationId(),
  ])
  const hasInterview = parseHasInterview(resolvedSearchParams[INTERVIEW_SEARCH_PARAM])

  if (hasInterview === null) {
    redirect('/manage')
  }

  return (
    <PostingCreateNewForm
      hasInterview={hasInterview}
      savedOrganizationId={savedOrganizationId}
      defaultValues={EMPTY_POSTING_CREATE}
    />
  )
}

export { PostingCreateContent }
