import { OrganizerGnb } from '@/features/user/components/gnb/organizerGnb'
import { LoginRequired } from '@/features/user/components/loginRequired/loginRequired'
import { MobileBlockNotice } from '@/features/user/components/mobileBlockNotice/mobileBlockNotice'
import { ToastProvider } from '@/providers/toastProvider'

export default function ManageLayout({ children }: LayoutProps<'/manage'>) {
  return (
    <ToastProvider>
      <MobileBlockNotice />
      {/* 모바일은 막힘 화면만 표시 */}
      <div className="max-tablet:hidden">
        <LoginRequired>
          <OrganizerGnb />
          <div className="px-page-padding pt-(--page-padding-top) pb-(--page-padding-bottom)">
            <div className="mx-auto w-full max-w-page">{children}</div>
          </div>
        </LoginRequired>
      </div>
    </ToastProvider>
  )
}
