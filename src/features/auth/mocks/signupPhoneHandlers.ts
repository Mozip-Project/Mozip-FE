import { HttpResponse } from 'msw'
import type {
  RequestPhoneVerificationMutation,
  RequestPhoneVerificationMutationVariables,
  VerifyPhoneMutation,
  VerifyPhoneMutationVariables,
} from '@/gql/graphql'
import { graphqlApi } from '@/mocks/graphqlApi'
import type { GraphQLResponseBody } from 'msw/graphql'

// 개발 중에는 개발 서버로 보내 handler 목록에 넣지 않고, 테스트에서 server.use로 붙임
const MOCK_PHONE_VERIFICATION_CODE = '123456'
// 명세의 개발 서버 개발용 회원 번호, USER_001 확인용
const REGISTERED_PHONES = ['01000000001', '01000000002', '01000000003']

const signupPhoneHandlers = [
  graphqlApi.mutation<RequestPhoneVerificationMutation, RequestPhoneVerificationMutationVariables>(
    'RequestPhoneVerification',
    ({ variables: { phone } }) => {
      if (REGISTERED_PHONES.includes(phone)) {
        return HttpResponse.json<GraphQLResponseBody<never>>({
          errors: [{ message: '이미 가입된 휴대폰 번호입니다.', extensions: { code: 'USER_001' } }],
          data: null,
        })
      }
      return HttpResponse.json({ data: { requestPhoneVerification: true } })
    },
  ),

  graphqlApi.mutation<VerifyPhoneMutation, VerifyPhoneMutationVariables>(
    'VerifyPhone',
    ({ variables: { code } }) =>
      HttpResponse.json({ data: { verifyPhone: code === MOCK_PHONE_VERIFICATION_CODE } }),
  ),
]

export { MOCK_PHONE_VERIFICATION_CODE, signupPhoneHandlers }
