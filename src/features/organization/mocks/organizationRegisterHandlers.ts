import { delay, HttpResponse } from 'msw'
import type {
  OrganizationNameAvailableQuery,
  OrganizationNameAvailableQueryVariables,
  RequestOrganizationEmailVerificationMutation,
  RequestOrganizationEmailVerificationMutationVariables,
  VerifyOrganizationEmailMutation,
  VerifyOrganizationEmailMutationVariables,
} from '@/gql/graphql'
import { graphqlApi } from '@/mocks/graphqlApi'
import { MOCK_RESPONSE_DELAY_MS } from '@/mocks/responseDelay'

// 서버·명세가 없어 학교 메일 인증과 같은 5분 유효로 가정
const VERIFICATION_CODE_VALID_MS = 5 * 60 * 1000
// 다른 인증 mock과 같은 고정 인증코드
const MOCK_ORGANIZATION_EMAIL_CODE = '123456'

// 중복 확인 거절을 볼 수 있는 가상의 이미 있는 단체 이름
const TAKEN_ORGANIZATION_NAME = 'MOZIP'

let emailRequestedAt = new Map<string, number>()

function resetOrganizationRegister() {
  emailRequestedAt = new Map()
}

const organizationRegisterHandlers = [
  graphqlApi.query<OrganizationNameAvailableQuery, OrganizationNameAvailableQueryVariables>(
    'OrganizationNameAvailable',
    async ({ variables: { name } }) => {
      await delay(MOCK_RESPONSE_DELAY_MS)
      return HttpResponse.json({
        data: { organizationNameAvailable: name.trim() !== TAKEN_ORGANIZATION_NAME },
      })
    },
  ),

  graphqlApi.mutation<
    RequestOrganizationEmailVerificationMutation,
    RequestOrganizationEmailVerificationMutationVariables
  >('RequestOrganizationEmailVerification', async ({ variables: { email } }) => {
    await delay(MOCK_RESPONSE_DELAY_MS)
    emailRequestedAt.set(email, Date.now())
    return HttpResponse.json({ data: { requestOrganizationEmailVerification: true } })
  }),

  graphqlApi.mutation<VerifyOrganizationEmailMutation, VerifyOrganizationEmailMutationVariables>(
    'VerifyOrganizationEmail',
    async ({ variables: { email, code } }) => {
      await delay(MOCK_RESPONSE_DELAY_MS)
      const requestedAt = emailRequestedAt.get(email)
      const isCodeValid =
        code === MOCK_ORGANIZATION_EMAIL_CODE &&
        requestedAt !== undefined &&
        Date.now() - requestedAt <= VERIFICATION_CODE_VALID_MS
      return HttpResponse.json({ data: { verifyOrganizationEmail: isCodeValid } })
    },
  ),
]

export {
  MOCK_ORGANIZATION_EMAIL_CODE,
  organizationRegisterHandlers,
  resetOrganizationRegister,
  TAKEN_ORGANIZATION_NAME,
}
