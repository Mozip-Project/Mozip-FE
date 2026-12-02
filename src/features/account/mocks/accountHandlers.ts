import { delay, HttpResponse } from 'msw'
import type {
  MyAccountFieldsFragment,
  MyAccountQuery,
  MyAccountQueryVariables,
  UpdateNotificationSettingsInput,
  UpdateNotificationSettingsMutation,
  UpdateNotificationSettingsMutationVariables,
  WithdrawMutation,
  WithdrawMutationVariables,
} from '@/gql/graphql'
import { graphqlApi } from '@/mocks/graphqlApi'
import {
  MOCK_ORGANIZATION_ID,
  MOCK_ORGANIZATION_LOGO_URL,
  MOCK_ORGANIZATION_NAME,
} from '@/mocks/mockOrganization'
import { MOCK_RESPONSE_DELAY_MS } from '@/mocks/responseDelay'

// 이름은 모두 가상, 단체 1은 대표자·단체 2는 운영진으로 소속
const MY_NAME = '김모집'

// 학교·이메일·전화번호는 가상
function createInitialAccount(): MyAccountFieldsFragment {
  return {
    id: 'user-1',
    phone: '01012345678',
    name: MY_NAME,
    profileImageUrl: null,
    school: { name: '모집대학교' },
    schoolVerification: {
      schoolName: null,
      email: 'mozip@mozip.ac.kr',
      school: { name: '모집대학교' },
    },
    memberships: [
      {
        id: 'member-1',
        role: 'REPRESENTATIVE',
        organization: {
          id: MOCK_ORGANIZATION_ID,
          name: MOCK_ORGANIZATION_NAME,
          logoUrl: MOCK_ORGANIZATION_LOGO_URL,
        },
        team: { name: '기획팀' },
      },
      {
        id: 'member-2',
        role: 'OPERATOR',
        organization: { id: '2', name: '멋쟁이개발자', logoUrl: null },
        team: null,
      },
    ],
    notificationSettings: {
      notifyResult: true,
      notifyScrap: true,
      notifyOperator: true,
      marketingAgreed: false,
    },
  }
}

// 저장 결과가 새로고침 전까지 유지되도록 메모리에 보관
let account = createInitialAccount()

function resetMyAccount() {
  account = createInitialAccount()
}

// 정보 수정 MSW(accountEditHandlers)가 같은 계정을 읽고 고치도록 공개
function getMockAccount() {
  return account
}

function updateMockAccount(
  patch: Partial<Pick<MyAccountFieldsFragment, 'name' | 'phone' | 'profileImageUrl'>>,
) {
  account = { ...account, ...patch }
  return account
}

// 마케팅 수신은 null이면 유지
function applyNotificationSettings({ marketingAgreed, ...input }: UpdateNotificationSettingsInput) {
  const { notificationSettings } = account
  account = {
    ...account,
    notificationSettings: {
      ...input,
      marketingAgreed: marketingAgreed ?? notificationSettings.marketingAgreed,
    },
  }
  return account.notificationSettings
}

const accountHandlers = [
  graphqlApi.query<MyAccountQuery, MyAccountQueryVariables>('MyAccount', async () => {
    await delay(MOCK_RESPONSE_DELAY_MS)
    return HttpResponse.json({ data: { me: account } })
  }),

  graphqlApi.mutation<
    UpdateNotificationSettingsMutation,
    UpdateNotificationSettingsMutationVariables
  >('UpdateNotificationSettings', async ({ variables }) => {
    await delay(MOCK_RESPONSE_DELAY_MS)
    return HttpResponse.json({
      data: { updateNotificationSettings: applyNotificationSettings(variables.input) },
    })
  }),

  // 샘플 회원은 대표자라 명세대로면 항상 USER_409, 개발 중 탈퇴 흐름 확인을 위해 성공 응답
  graphqlApi.mutation<WithdrawMutation, WithdrawMutationVariables>('Withdraw', async () => {
    await delay(MOCK_RESPONSE_DELAY_MS)
    return HttpResponse.json({ data: { withdraw: true } })
  }),
]

export { getMockAccount, resetMyAccount, updateMockAccount, accountHandlers }
