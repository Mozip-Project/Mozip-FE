import { HttpResponse } from 'msw'
import type { MeQuery, MeQueryVariables } from '@/gql/graphql'
import { graphqlApi } from '@/mocks/graphqlApi'
import {
  MOCK_ORGANIZATION_ID,
  MOCK_ORGANIZATION_LOGO_URL,
  MOCK_ORGANIZATION_NAME,
} from '@/mocks/mockOrganization'

// 앱의 me는 실서버로 보내므로 테스트에서만 쓰는 기본 응답, 단체 1은 대표자·단체 2는 운영진
const ME_SAMPLE = {
  id: 'user-1',
  name: '김모집',
  profileImageUrl: null,
  memberships: [
    {
      role: 'REPRESENTATIVE',
      organization: {
        id: MOCK_ORGANIZATION_ID,
        name: MOCK_ORGANIZATION_NAME,
        logoUrl: MOCK_ORGANIZATION_LOGO_URL,
        reviewStatus: 'APPROVED',
      },
    },
    {
      role: 'OPERATOR',
      organization: { id: '2', name: '멋쟁이개발자', logoUrl: null, reviewStatus: 'APPROVED' },
    },
  ],
} satisfies MeQuery['me']

const meHandler = graphqlApi.query<MeQuery, MeQueryVariables>('Me', () =>
  HttpResponse.json({ data: { me: ME_SAMPLE } }),
)

export { meHandler }
