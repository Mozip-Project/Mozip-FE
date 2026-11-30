import { SidebarLayout } from '@/components/ui/Sidebar/sidebarLayout'
import { MyPageNav } from '@/features/account/components/myPageNav/myPageNav'

export default function MyPageLayout({ children }: LayoutProps<'/manage/mypage'>) {
  return <SidebarLayout sidebar={<MyPageNav mode="organizer" />}>{children}</SidebarLayout>
}
