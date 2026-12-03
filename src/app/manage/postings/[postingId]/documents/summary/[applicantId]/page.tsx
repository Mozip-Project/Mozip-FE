import { Suspense } from 'react'
import { ApplicantOpinionsContent } from '@/features/recruitment/components/organizer/applicantOpinions/applicantOpinionsContent'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: '운영진 의견' }

export default function ApplicantOpinionsPage() {
  return (
    <div className="flex page-min-height flex-col gap-gap-xl">
      <Suspense>
        <ApplicantOpinionsContent />
      </Suspense>
    </div>
  )
}
