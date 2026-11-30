import { OrganizerGnb } from '@/features/account/components/gnb/organizerGnb'
import { LoginRequired } from '@/features/account/components/loginRequired/loginRequired'
import { MobileBlockNotice } from '@/features/account/components/mobileBlockNotice/mobileBlockNotice'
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
