import { delay, HttpResponse } from 'msw'
import type {
  OrganizationNameAvailableQuery,
  OrganizationNameAvailableQueryVariables,
  RequestOrganizationEmailVerificationMutation,
  RequestOrganizationEmailVerificationMutationVariables,
  ResubmitOrganizationMutation,
  ResubmitOrganizationMutationVariables,
  VerifyOrganizationEmailMutation,
  VerifyOrganizationEmailMutationVariables,
} from '@/gql/graphql'
import { graphqlApi } from '@/mocks/graphqlApi'
import { MOCK_RESPONSE_DELAY_MS } from '@/mocks/responseDelay'
import type { GraphQLResponseBody } from 'msw/graphql'

// 백엔드 PR #164 명세 기준
const VERIFICATION_CODE_VALID_MS = 5 * 60 * 1000
const RESEND_COOLDOWN_MS = 60 * 1000
const MAX_CODE_ATTEMPTS = 5
// 다른 인증 mock과 같은 고정 인증코드
const MOCK_ORGANIZATION_EMAIL_CODE = '123456'
// 다른 단체가 쓰는 메일 거절을 볼 수 있는 가상의 주소
const TAKEN_ORGANIZATION_EMAIL = 'taken@mozip.test'

// 중복 확인 거절을 볼 수 있는 가상의 이미 있는 단체 이름
const TAKEN_ORGANIZATION_NAME = 'MOZIP'

type EmailVerification = {
  requestedAt: number
  failedAttempts: number
  isConfirmed: boolean
}

let emailVerifications = new Map<string, EmailVerification>()

function resetOrganizationRegister() {
  emailVerifications = new Map()
}

function errorResponse(code: string, message: string, reason?: string) {
  return HttpResponse.json<GraphQLResponseBody<never>>({
    errors: [{ message, extensions: { code, reason } }],
    data: null,
  })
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
    if (email === TAKEN_ORGANIZATION_EMAIL) {
      return errorResponse('ORG_409', '이미 다른 단체가 쓰는 메일입니다.', 'EMAIL_ALREADY_USED')
    }
    const previous = emailVerifications.get(email)
    if (previous && Date.now() - previous.requestedAt < RESEND_COOLDOWN_MS) {
      return errorResponse('ORG_429', '잠시 후 다시 요청해 주세요.')
    }
    // 새로 요청하면 이전 코드·인증 완료는 지워짐
    emailVerifications.set(email, {
      requestedAt: Date.now(),
      failedAttempts: 0,
      isConfirmed: false,
    })
    return HttpResponse.json({ data: { requestOrganizationEmailVerification: true } })
  }),

  graphqlApi.mutation<VerifyOrganizationEmailMutation, VerifyOrganizationEmailMutationVariables>(
    'VerifyOrganizationEmail',
    async ({ variables: { email, code } }) => {
      await delay(MOCK_RESPONSE_DELAY_MS)
      const verification = emailVerifications.get(email)
      if (verification?.isConfirmed) {
        return errorResponse('ORG_409', '이미 인증을 마친 메일입니다.', 'EMAIL_ALREADY_CONFIRMED')
      }
      const isUsable =
        verification !== undefined &&
        verification.failedAttempts < MAX_CODE_ATTEMPTS &&
        Date.now() - verification.requestedAt <= VERIFICATION_CODE_VALID_MS
      if (!isUsable) {
        return HttpResponse.json({ data: { verifyOrganizationEmail: false } })
      }
      if (code !== MOCK_ORGANIZATION_EMAIL_CODE) {
        verification.failedAttempts += 1
        return HttpResponse.json({ data: { verifyOrganizationEmail: false } })
      }
      verification.isConfirmed = true
      return HttpResponse.json({ data: { verifyOrganizationEmail: true } })
    },
  ),

  // 서버 배포 전이라 다시 신청만 받아 주고, 심사 상태 조회는 실서버 값 그대로
  graphqlApi.mutation<ResubmitOrganizationMutation, ResubmitOrganizationMutationVariables>(
    'ResubmitOrganization',
    async ({ variables: { id } }) => {
      await delay(MOCK_RESPONSE_DELAY_MS)
      return HttpResponse.json({
        data: { resubmitOrganization: { id: String(id), reviewStatus: 'PENDING' } },
      })
    },
  ),
]

export {
  MOCK_ORGANIZATION_EMAIL_CODE,
  organizationRegisterHandlers,
  resetOrganizationRegister,
  TAKEN_ORGANIZATION_EMAIL,
  TAKEN_ORGANIZATION_NAME,
}
