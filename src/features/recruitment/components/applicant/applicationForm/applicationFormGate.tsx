'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState, type ComponentProps } from 'react'
import { getApplicationPostingDetailPath } from '@/features/posting/routes'
import {
  useApplicantProfileQuery,
  usePostingMyApplicationsQuery,
} from '@/features/recruitment/api/applicant/queries'
import type { ApplicantProfile } from '@/features/recruitment/types'
import {
  getLatestDraft,
  type MyApplicationResponse,
} from '@/features/recruitment/utils/applicationDraft'
import { markAppliedPositions } from '@/features/recruitment/utils/applicationFormPosting'
import type { ApplicantProfileQuery } from '@/gql/graphql'
import { maskPhoneNumber } from '@/utils/phone'
import { ApplicationForm } from './applicationForm'
import { ApplicationFormError } from './applicationFormError'
import { ApplicationFormSkeleton } from './applicationFormSkeleton'

type ApplicantMe = ApplicantProfileQuery['me']

type SavedPhoto = {
  url: string | null
  fileKey: string
}

// 서버 업로드 용도(PROFILE_IMAGE)의 키 접두사
const PROFILE_IMAGE_KEY_PREFIX = 'profile-image/'

// TODO: Me.profileImageFileKey 생기면 교체, 지금은 조회 주소 경로에서 추출
function toProfileImageFileKey(url: string) {
  try {
    const path = decodeURIComponent(new URL(url).pathname)
    const keyStart = path.indexOf(`/${PROFILE_IMAGE_KEY_PREFIX}`)
    return keyStart === -1 ? null : path.slice(keyStart + 1)
  } catch {
    return null
  }
}

// 이어 쓰는 지원서 사진이 없으면 마이페이지 사진
function getSavedPhoto(
  me: ApplicantMe,
  savedDraft: MyApplicationResponse | null,
): SavedPhoto | null {
  if (savedDraft?.profileImageFileKey) {
    return { url: savedDraft.profileImageUrl, fileKey: savedDraft.profileImageFileKey }
  }
  const fileKey = me.profileImageUrl ? toProfileImageFileKey(me.profileImageUrl) : null
  return fileKey ? { url: me.profileImageUrl, fileKey } : null
}

function toApplicantProfile(me: ApplicantMe, savedPhotoUrl: string | null): ApplicantProfile {
  return {
    name: me.name,
    savedPhotoUrl,
    maskedPhone: maskPhoneNumber(me.phone),
    university: me.school?.name ?? '',
    email: me.schoolEmail,
  }
}

type ApplicationFormGateProps = Omit<
  ComponentProps<typeof ApplicationForm>,
  'savedDraft' | 'profile' | 'savedPhotoFileKey'
>

// Next 화면 보존 대응, 링크로 들어오면 새로 시작하고 뒤로가기는 입력 유지
function ApplicationFormGate(props: ApplicationFormGateProps) {
  const { bfcacheId } = useRouter()
  return <ApplicationFormGateContent key={bfcacheId} {...props} />
}

// 지원 여부, 임시 저장, 프로필을 브라우저에서 조회한 뒤 지원서 표시
function ApplicationFormGateContent({ positions, ...formProps }: ApplicationFormGateProps) {
  const { postingId } = formProps
  const router = useRouter()
  const {
    data: cachedOrFreshMyApplications,
    dataUpdatedAt: myApplicationsUpdatedAt,
    isError: isMyApplicationsError,
  } = usePostingMyApplicationsQuery(postingId)
  // 들어올 때 캐시에 있던 내 지원서를 받은 시각, 캐시가 없으면 0
  const [cachedMyApplicationsUpdatedAt] = useState(myApplicationsUpdatedAt)
  // 캐시는 다른 화면에 있던 동안의 임시 저장을 몰라 자동 저장이 덮어쓰므로 들어온 뒤 새로 받은 값만 사용
  const myApplications =
    myApplicationsUpdatedAt > cachedMyApplicationsUpdatedAt
      ? cachedOrFreshMyApplications
      : undefined
  const { data: me, isError: isProfileError } = useApplicantProfileQuery()

  const positionsWithApplied =
    positions && myApplications ? markAppliedPositions(positions, myApplications) : positions
  // TODO: 서버가 공고당 지원서 하나만 받아 다른 포지션 지원은 백엔드 수정 대기
  const hasNothingToApply = positionsWithApplied
    ? positionsWithApplied.length > 0 &&
      positionsWithApplied.every((position) => position.appliedAt !== null)
    : (myApplications?.some((application) => application.submittedAt !== null) ?? false)

  // 더 지원할 수 없으면 내 지원에서 연 공고 상세로, 뒤로 가기로 돌아오지 않도록 replace
  useEffect(() => {
    if (hasNothingToApply) {
      router.replace(getApplicationPostingDetailPath(postingId))
    }
  }, [hasNothingToApply, postingId, router])

  // 첫 조회 실패만 실패 화면, 다시 조회가 실패해도 작성 중인 지원서는 유지
  // 임시 저장을 모른 채 빈 지원서로 시작하면 자동 저장이 기존 임시 저장을 덮어써 실패 화면
  if ((!myApplications && isMyApplicationsError) || (!me && isProfileError)) {
    return <ApplicationFormError />
  }
  if (!myApplications || !me || hasNothingToApply) {
    return <ApplicationFormSkeleton />
  }
  const savedDraft = getLatestDraft(myApplications)
  const savedPhoto = getSavedPhoto(me, savedDraft)
  // 시작값은 처음 그릴 때만 읽어 다시 조회해도 입력 유지
  return (
    <ApplicationForm
      {...formProps}
      positions={positionsWithApplied}
      profile={toApplicantProfile(me, savedPhoto?.url ?? null)}
      savedDraft={savedDraft}
      savedPhotoFileKey={savedPhoto?.fileKey ?? null}
    />
  )
}

export { ApplicationFormGate }
