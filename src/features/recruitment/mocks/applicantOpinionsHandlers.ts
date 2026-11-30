import { delay, HttpResponse } from 'msw'
import { getOrganizationMembers } from '@/features/organization/mocks/organizationMemberHandlers'
import { MOZIP_POSITIONS } from '@/features/posting/mocks/postingDetailHandlers'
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
  EVALUATOR_MEMBER_IDS,
  findApplication,
  getApplicationEvaluations,
  getEvaluationSummary,
} from './organizerApplicationStore'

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
            docEvaluations: getApplicationEvaluations(application, posting.status).map(
              ({ memberId, status, opinion, memo, submittedAt, scores }) => ({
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
              }),
            ),
          },
        },
      })
    },
  ),

  // 취합 계산이 운영진 세 명 기준이라 단체 운영진 중 그 세 명만
  graphqlApi.query<OpinionEvaluatorsQuery, OpinionEvaluatorsQueryVariables>(
    'OpinionEvaluators',
    async ({ variables }) => {
      await delay(MOCK_RESPONSE_DELAY_MS)
      const members = getOrganizationMembers(String(variables.organizationId))
      if (!members) {
        return HttpResponse.json(errorBody('COMMON_403', '접근 권한이 없습니다.'))
      }

      return HttpResponse.json({
        data: {
          members: members
            .filter(({ id }) => EVALUATOR_MEMBER_IDS.includes(id))
            .map(({ id, user, team }) => ({ id, user: { name: user.name }, team })),
        },
      })
    },
  ),
]

export { applicantOpinionsHandlers }
