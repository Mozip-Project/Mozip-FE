import { unstable_rethrow } from 'next/navigation'
import { connection } from 'next/server'
import { getPostingDetail } from '@/features/posting/api/applicant/api'
import { getPostingRecruitmentPhase, toPostingDetail } from '@/features/posting/utils/postingDetail'
import type { Metadata, ResolvedMetadata } from 'next'

const FALLBACK_METADATA: Metadata = { title: '공고 상세' }
const SHARE_DESCRIPTION = 'mozip.에서 공고를 확인하고 지원해보세요'

// 링크 공유 미리보기(카카오톡 등)에 공고 제목·대표 이미지 표시
async function getPostingShareMetadata(
  postingId: string,
  parentMetadata: ResolvedMetadata,
): Promise<Metadata> {
  // 마감 여부를 요청 시점 기준으로 판단
  await connection()
  const posting = await getPostingDetailOrNull(postingId)

  if (!posting) {
    return FALLBACK_METADATA
  }

  const detail = toPostingDetail(posting)
  const phase = getPostingRecruitmentPhase(
    detail.recruitmentStartsAt,
    detail.recruitmentEndsAt,
    new Date(),
  )

  // 마감 공고는 화면에서 not-found라 내용 노출 방지
  if (phase.status === 'closed') {
    return FALLBACK_METADATA
  }

  const parentOpenGraph = parentMetadata.openGraph

  return {
    title: detail.title,
    description: SHARE_DESCRIPTION,
    openGraph: {
      ...parentOpenGraph,
      title: detail.title,
      description: SHARE_DESCRIPTION,
      // 대표 이미지가 없으면 서비스 기본 이미지 유지
      images: detail.coverImageUrl ? [detail.coverImageUrl] : parentOpenGraph?.images,
    },
  }
}

async function getPostingDetailOrNull(postingId: string) {
  try {
    return await getPostingDetail(postingId)
  } catch (error) {
    unstable_rethrow(error)
    return null
  }
}

export { getPostingShareMetadata }
