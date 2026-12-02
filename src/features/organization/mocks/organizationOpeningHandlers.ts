import { HttpResponse } from 'msw'
import type {
  MarkApprovalNoticeSeenMutation,
  MarkApprovalNoticeSeenMutationVariables,
  OrganizationApprovalNoticeQuery,
  OrganizationApprovalNoticeQueryVariables,
} from '@/gql/graphql'
import { graphqlApi } from '@/mocks/graphqlApi'

// 새로고침해도 한 번만 보이도록 브라우저에 남김, 테스트(jsdom)도 같은 저장소 사용
const SEEN_STORAGE_KEY = 'mozip-mock-approval-notice-seen'

// Node(서버 쪽 MSW)에는 localStorage가 없어 그때는 기록하지 않음
function hasStorage() {
  return typeof localStorage !== 'undefined'
}

// 단체 ID별 처음 본 시각
function readSeenAtById(): Record<string, string> {
  if (!hasStorage()) {
    return {}
  }
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(SEEN_STORAGE_KEY) ?? '{}')
    if (typeof stored !== 'object' || stored === null || Array.isArray(stored)) {
      return {}
    }
    return Object.fromEntries(
      Object.entries(stored).filter(
        (entry): entry is [string, string] => typeof entry[1] === 'string',
      ),
    )
  } catch {
    return {}
  }
}

// 처음 본 시각만 남기고 다시 불러도 바꾸지 않음
function markSeen(organizationId: string) {
  if (!hasStorage()) {
    return
  }
  const seenAtById = readSeenAtById()
  seenAtById[organizationId] ??= new Date().toISOString()
  localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(seenAtById))
}

function resetOrganizationOpening() {
  if (hasStorage()) {
    localStorage.removeItem(SEEN_STORAGE_KEY)
  }
}

const organizationOpeningHandlers = [
  graphqlApi.query<OrganizationApprovalNoticeQuery, OrganizationApprovalNoticeQueryVariables>(
    'OrganizationApprovalNotice',
    ({ variables }) => {
      const id = String(variables.id)
      return HttpResponse.json({
        data: { organization: { id, approvalNoticeSeenAt: readSeenAtById()[id] ?? null } },
      })
    },
  ),

  graphqlApi.mutation<MarkApprovalNoticeSeenMutation, MarkApprovalNoticeSeenMutationVariables>(
    'MarkApprovalNoticeSeen',
    ({ variables }) => {
      const id = String(variables.organizationId)
      markSeen(id)
      return HttpResponse.json({
        data: {
          markApprovalNoticeSeen: { id, approvalNoticeSeenAt: readSeenAtById()[id] ?? null },
        },
      })
    },
  ),
]

export { organizationOpeningHandlers, resetOrganizationOpening }
