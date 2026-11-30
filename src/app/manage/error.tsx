'use client'

import { ErrorState } from '@/components/ui/ErrorState/errorState'

export default function ManageError() {
  return (
    <main>
      <h1 className="sr-only">오류</h1>
      <ErrorState kind="temporary" homeHref="/manage" className="page-min-height" />
    </main>
  )
}
