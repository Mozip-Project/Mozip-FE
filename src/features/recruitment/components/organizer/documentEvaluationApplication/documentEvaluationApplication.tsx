'use client'

import { ErrorState } from '@/components/ui/ErrorState/errorState'
import { AvailabilityCard } from '@/features/recruitment/components/submittedAnswerCards/availabilityCard'
import { SubmittedAnswerCards } from '@/features/recruitment/components/submittedAnswerCards/submittedAnswerCards'
import { useDocumentEvaluationApplication } from '@/features/recruitment/hooks/useDocumentEvaluationApplication'
import { ApplicantInfoCard } from './applicantInfoCard'
import { DocumentEvaluationApplicationSkeleton } from './documentEvaluationApplicationSkeleton'

type DocumentEvaluationApplicationProps = {
  postingId: string
  applicationId: string
}

function DocumentEvaluationApplication({
  postingId,
  applicationId,
}: DocumentEvaluationApplicationProps) {
  const { application, isError, isNotFound } = useDocumentEvaluationApplication(
    postingId,
    applicationId,
  )

  if (isNotFound) {
    return <ErrorState kind="notFound" homeHref="/manage" />
  }

  if (isError) {
    return <ErrorState kind="temporary" homeHref="/manage" />
  }

  if (!application) {
    return <DocumentEvaluationApplicationSkeleton />
  }

  return (
    <>
      <ApplicantInfoCard
        name={application.name}
        school={application.school}
        position={application.positionName}
        phone={application.phone}
        // TODO: 제출 시점 프로필에 이메일 추가 요청 필요
        email={null}
      />
      <SubmittedAnswerCards questionCards={application.questionCards} />
      <AvailabilityCard slots={application.availableSlots} />
    </>
  )
}

export { DocumentEvaluationApplication }
