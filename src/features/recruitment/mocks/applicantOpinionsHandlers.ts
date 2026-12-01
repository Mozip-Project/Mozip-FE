import { delay, HttpResponse } from 'msw'
import { MOZIP_POSITIONS } from '@/features/posting/mocks/postingSample'
import type {
  ApplicantOpinionsQuery,
  ApplicantOpinionsQueryVariables,
  OpinionEvaluatorsQuery,
  OpinionEvaluatorsQueryVariables,
} from '@/gql/graphql'
import { graphqlApi } from '@/mocks/graphqlApi'
import { MOCK_ORGANIZATION_ID } from '@/mocks/mockOrganization'
import { MOCK_RESPONSE_DELAY_MS } from '@/mocks/responseDelay'
import {
  findApplication,
  getApplicationEvaluations,
  getEvaluationSummary,
} from './organizerApplicationStore'

// organizerApplicationStore의 평가 운영진 세 명(나 + 다른 두 명)과 같은 id, 이름은 모두 가상
const EVALUATORS: OpinionEvaluatorsQuery['members'] = [
  { id: 'member-1', user: { name: '김하준' }, team: { name: '기획' } },
  { id: 'member-2', user: { name: '박지우' }, team: { name: '디자인' } },
  { id: 'member-3', user: { name: '이도현' }, team: { name: '개발' } },
]

function errorBody(code: string, message: string) {
  return { errors: [{ message, extensions: { code } }], data: null }
}

const applicantOpinionsHandlers = [
  // 서류 평가 취합과 같은 지원자 데이터라 결과·의견 수·평균이 취합 표와 같음
  graphqlApi.query<ApplicantOpinionsQuery, ApplicantOpinionsQueryVariables>(
    'ApplicantOpinions',
    async ({ variables }) => {
      await delay(MOCK_RESPONSE_DELAY_MS)
      const found = findApplication(String(variables.id))
      if (!found) {
        return HttpResponse.json(errorBody('APPLICATION_404', '지원서를 찾을 수 없습니다.'))
      }

      const { application, posting, sample } = found
      const position = sample.noPosition
        ? undefined
        : MOZIP_POSITIONS.find(({ id }) => id === application.positionId)

      return HttpResponse.json({
        data: {
          application: {
            id: application.id,
            user: { name: application.name },
            position: position ? { id: position.id, name: position.name } : null,
            docResult: getEvaluationSummary(application, posting.status).docResult,
            posting: { id: posting.id, organization: { id: MOCK_ORGANIZATION_ID } },
          },
          // 서버는 작성 중(DRAFT) 평가를 빼고 줌
          docEvaluations: getApplicationEvaluations(application, posting.status)
            .filter(({ status }) => status === 'SAVED')
            .map(({ memberId, status, opinion, memo, submittedAt, scores }) => ({
              id: `evaluation-${application.id}-${memberId}`,
              status,
              opinion,
              memo,
              submittedAt,
              member: { id: memberId },
              scores: scores.map(({ questionId, score }) => ({
                question: { id: questionId },
                score,
              })),
            })),
        },
      })
    },
  ),

  // 취합 계산과 같은 운영진 세 명만, 다른 단체는 권한 없음
  graphqlApi.query<OpinionEvaluatorsQuery, OpinionEvaluatorsQueryVariables>(
    'OpinionEvaluators',
    async ({ variables }) => {
      await delay(MOCK_RESPONSE_DELAY_MS)
      if (String(variables.organizationId) !== MOCK_ORGANIZATION_ID) {
        return HttpResponse.json(errorBody('COMMON_403', '접근 권한이 없습니다.'))
      }

      return HttpResponse.json({
        data: {
          members: EVALUATORS,
        },
      })
    },
  ),
]

export { applicantOpinionsHandlers }
