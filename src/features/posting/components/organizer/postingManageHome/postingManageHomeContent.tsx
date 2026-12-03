'use client'

import { Button } from '@/components/ui/Button/button'
import { ErrorState } from '@/components/ui/ErrorState/errorState'
import { PageHeader } from '@/components/ui/PageHeader/pageHeader'
import { useCurrentOrganization } from '@/features/organization/hooks/useCurrentOrganization'
import { useOrganizationPostingsQuery } from '@/features/posting/api/organizer/queries'
import { PostingStartDialog } from '@/features/posting/components/organizer/postingStartDialog'
import { MANAGED_POSTING_TAB_STATUSES } from '@/features/posting/types/managedPosting'
import { PostingManageBoard } from './postingManageBoard'
import { PostingManageHomeSkeleton } from './postingManageHomeSkeleton'

type PostingManageHomeContentProps = {
  savedOrganizationId: string | undefined
}

function PostingManageHomeContent({ savedOrganizationId }: PostingManageHomeContentProps) {
  const { meQuery, organizations, currentOrganizationId } =
    useCurrentOrganization(savedOrganizationId)
  // 단체명은 헤더 단체 선택과 같은 내 정보(me) 값 사용
  const organization = organizations.find(({ id }) => id === currentOrganizationId)
  // 보드와 같은 query라 요청은 한 번, 첫 탭 목록까지 받은 뒤 화면을 한 번에 표시
  const firstTabQuery = useOrganizationPostingsQuery(
    organization?.id ?? null,
    MANAGED_POSTING_TAB_STATUSES.published,
  )

  if (meQuery.isError) {
    return <ErrorState kind="temporary" homeHref="/manage" className="page-min-height" />
  }
  // 소속 단체가 없으면 헤더(OrganizationSwitcher)가 다른 화면으로 이동
  if (meQuery.isSuccess && !organization) {
    return null
  }
  // 첫 응답 전까지만 대기, isPending은 실패 후 재요청 때 다시 true라 보드가 내려갔다 올라오며 요청 반복
  if (!organization || !firstTabQuery.isFetched) {
    return <PostingManageHomeSkeleton />
  }

  return (
    <>
      <PageHeader
        title={organization.name}
        actions={
          <PostingStartDialog>
            <Button size="m" data-track-target="home_new_posting">
              새 공고 만들기
            </Button>
          </PostingStartDialog>
        }
      />
      {/* TODO: MVP 범위 밖, 이용권 배너(OrganizationPlanBanner)는 추후 연결 */}
      <PostingManageBoard organizationId={organization.id} />
    </>
  )
}

export { PostingManageHomeContent }
