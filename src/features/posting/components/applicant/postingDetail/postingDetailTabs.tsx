import { StickyTopBar } from '@/components/ui/StickyTopBar/stickyTopBar'
import { TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs/tabs'
import { ORGANIZATION_TYPE_LABEL } from '@/features/organization/types'
import { OrganizationIntroPanel } from '@/features/posting/components/postingDetailSections/organizationIntroPanel'
import { PostingNoticePanel } from '@/features/posting/components/postingDetailSections/postingNoticePanel'
import { PostingQuestionPanel } from '@/features/posting/components/postingDetailSections/postingQuestionPanel'
import type { PostingDetail } from '@/features/posting/types'
import { PostingDetailTabsRoot } from './postingDetailTabsRoot'
import type { ReactNode } from 'react'

type PostingDetailTabsProps = {
  detail: PostingDetail
  // 진행 중인 다른 모집의 D-day 계산 기준
  now: Date
  footer?: ReactNode
}

// 탭을 겹쳐 전환 시 높이 유지, 숨긴 탭은 한 화면 높이까지만 반영
const PANEL_CLASS_NAME =
  'col-start-1 row-start-1 flex flex-col gap-gap-xl data-[state=inactive]:invisible data-[state=inactive]:sticky-content-max-height data-[state=inactive]:overflow-hidden'

// 모바일 375px 한 줄에 탭 3개가 들어가는 Figma 글자 크기
const TRIGGER_CLASS_NAME = 'max-tablet:text-body2'

function PostingDetailTabs({ detail, now, footer }: PostingDetailTabsProps) {
  const organizationTypeLabel = ORGANIZATION_TYPE_LABEL[detail.organization.type]

  return (
    <PostingDetailTabsRoot defaultValue="notice">
      <StickyTopBar className="before:pointer-events-none before:absolute before:inset-x-0 before:top-full before:h-gap-xl before:bg-linear-to-b before:from-(--background-color-layer-default) before:to-transparent max-tablet:before:hidden">
        <TabsList aria-label="공고 내용" className="border-b border-neutral-subtle">
          <TabsTrigger value="notice" className={TRIGGER_CLASS_NAME}>
            모집 안내
          </TabsTrigger>
          <TabsTrigger value="organization" className={TRIGGER_CLASS_NAME}>
            {organizationTypeLabel} 소개
          </TabsTrigger>
          <TabsTrigger value="questions" className={TRIGGER_CLASS_NAME}>
            지원 문항 미리보기
          </TabsTrigger>
        </TabsList>
      </StickyTopBar>

      <div className="grid">
        <TabsContent value="notice" forceMount className={PANEL_CLASS_NAME}>
          <PostingNoticePanel
            title={detail.title}
            coverImageUrl={detail.coverImageUrl}
            content={detail.content}
          />
          {footer}
        </TabsContent>

        <TabsContent value="organization" forceMount className={PANEL_CLASS_NAME}>
          <OrganizationIntroPanel organization={detail.organization} now={now} />
          {footer}
        </TabsContent>

        <TabsContent value="questions" forceMount className={PANEL_CLASS_NAME}>
          <PostingQuestionPanel positions={detail.positions} questions={detail.questions} />
          {footer}
        </TabsContent>
      </div>
    </PostingDetailTabsRoot>
  )
}

export { PostingDetailTabs }
