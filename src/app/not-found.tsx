import { ErrorState } from '@/components/ui/ErrorState/errorState'
import { PublicGnb } from '@/features/account/components/gnb/publicGnb'
import { ToastProvider } from '@/providers/toastProvider'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: '페이지를 찾을 수 없음' }

export default function NotFound() {
  return (
    <ToastProvider>
      <PublicGnb />
      <div className="px-page-padding pt-(--page-padding-top) pb-(--page-padding-bottom)">
        <main className="mx-auto w-full max-w-page">
          <h1 className="sr-only">페이지를 찾을 수 없음</h1>
          <ErrorState kind="notFound" homeHref="/" className="page-min-height" />
        </main>
      </div>
    </ToastProvider>
  )
}
