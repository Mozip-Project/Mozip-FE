'use client'

import { ErrorState } from '@/components/ui/ErrorState/errorState'

export default function ApplicantError() {
  return (
    <main>
      <h1 className="sr-only">오류</h1>
      <ErrorState kind="temporary" homeHref="/" className="page-min-height" />
    </main>
  )
}
