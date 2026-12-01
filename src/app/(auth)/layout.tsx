import { GuestGnb } from '@/features/account/components/gnb/guestGnb'
import { ToastProvider } from '@/providers/toastProvider'

export default function AuthLayout({ children }: LayoutProps<'/'>) {
  return (
    <ToastProvider>
      <GuestGnb />
      <div className="px-page-padding pt-(--page-padding-top) pb-(--page-padding-bottom)">
        {children}
      </div>
    </ToastProvider>
  )
}
