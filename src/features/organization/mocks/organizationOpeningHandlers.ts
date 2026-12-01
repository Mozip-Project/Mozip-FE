import { HttpResponse } from 'msw'
import type {
  MarkOrganizationOpeningNoticeSeenMutation,
  MarkOrganizationOpeningNoticeSeenMutationVariables,
  OrganizationOpeningNoticeSeenQuery,
  OrganizationOpeningNoticeSeenQueryVariables,
} from '@/gql/graphql'
import { graphqlApi } from '@/mocks/graphqlApi'

// 새로고침해도 한 번만 보이도록 브라우저에 남김, 테스트(jsdom)도 같은 저장소 사용
const SEEN_STORAGE_KEY = 'mozip-mock-opening-notice-seen'

// Node(서버 쪽 MSW)에는 localStorage가 없어 그때는 기록하지 않음
function hasStorage() {
  return typeof localStorage !== 'undefined'
}

function readSeenOrganizationIds(): string[] {
  if (!hasStorage()) {
    return []
  }
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(SEEN_STORAGE_KEY) ?? '[]')
    return Array.isArray(stored) ? stored.filter((id) => typeof id === 'string') : []
  } catch {
    return []
  }
}

function markSeen(organizationId: string) {
  if (!hasStorage()) {
    return
  }
  const seenIds = new Set(readSeenOrganizationIds()).add(organizationId)
  localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify([...seenIds]))
}

function resetOrganizationOpening() {
  if (hasStorage()) {
    localStorage.removeItem(SEEN_STORAGE_KEY)
  }
}

const organizationOpeningHandlers = [
  graphqlApi.query<OrganizationOpeningNoticeSeenQuery, OrganizationOpeningNoticeSeenQueryVariables>(
    'OrganizationOpeningNoticeSeen',
    ({ variables: { organizationId } }) =>
      HttpResponse.json({
        data: {
          organizationOpeningNoticeSeen: readSeenOrganizationIds().includes(String(organizationId)),
        },
      }),
  ),

  graphqlApi.mutation<
    MarkOrganizationOpeningNoticeSeenMutation,
    MarkOrganizationOpeningNoticeSeenMutationVariables
  >('MarkOrganizationOpeningNoticeSeen', ({ variables: { organizationId } }) => {
    markSeen(String(organizationId))
    return HttpResponse.json({ data: { markOrganizationOpeningNoticeSeen: true } })
  }),
]

export { organizationOpeningHandlers, resetOrganizationOpening }
