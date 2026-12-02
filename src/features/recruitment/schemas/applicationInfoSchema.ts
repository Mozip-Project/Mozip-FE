import { z } from 'zod'
import type { Grade } from '@/gql/graphql'

const GRADES = [
  'FIRST',
  'SECOND',
  'THIRD',
  'FOURTH',
  'FIFTH_OR_ABOVE',
  'GRADUATION_DEFERRED',
] as const satisfies readonly Grade[]

type ApplicationInfoRule = {
  // 지원할 수 있는(아직 지원하지 않은) 포지션 id, null은 포지션 없는 모집
  selectablePositionIds: readonly string[] | null
  requiresProfilePhoto: boolean
}

function createApplicationInfoSchema({
  selectablePositionIds,
  requiresProfilePhoto,
}: ApplicationInfoRule) {
  return z
    .object({
      positionId: z.string(),
      department: z.string().trim().min(1, '학과를 입력해 주세요'),
      grade: z.enum(GRADES).nullable(),
      // 새로 고른 사진, 미리보기용
      photo: z.instanceof(File).nullable(),
      photoFileKey: z.string().nullable(),
    })
    .superRefine(({ positionId, grade, photoFileKey }, context) => {
      if (selectablePositionIds && !selectablePositionIds.includes(positionId)) {
        context.addIssue({ code: 'custom', path: ['positionId'] })
      }
      if (!grade) {
        context.addIssue({ code: 'custom', path: ['grade'], message: '학년을 선택해 주세요' })
      }
      // 서버는 지원서에 보낸 사진 키만 확인
      if (requiresProfilePhoto && !photoFileKey) {
        context.addIssue({ code: 'custom', path: ['photo'] })
      }
    })
}

type ApplicationInfoValues = z.input<ReturnType<typeof createApplicationInfoSchema>>

const EMPTY_APPLICATION_INFO = {
  positionId: '',
  department: '',
  grade: null,
  photo: null,
  photoFileKey: null,
} satisfies ApplicationInfoValues

export { createApplicationInfoSchema, EMPTY_APPLICATION_INFO, GRADES }
export type { ApplicationInfoRule, ApplicationInfoValues }
