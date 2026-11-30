'use client'

import { ErrorState } from '@/components/ui/ErrorState/errorState'
import { ApplicationAnswerCards } from '@/features/recruitment/components/applicationAnswerCards/applicationAnswerCards'
import { AvailabilityCard } from '@/features/recruitment/components/applicationAnswerCards/availabilityCard'
import { DocumentEvaluationApplicationSkeleton } from '@/features/recruitment/components/organizer/documentEvaluation/documentEvaluationSkeleton'
import { useDocumentEvaluationApplication } from '@/features/recruitment/hooks/useDocumentEvaluationApplication'
import { ApplicantInfoCard } from './applicantInfoCard'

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
      <ApplicationAnswerCards questionCards={application.questionCards} />
      <AvailabilityCard slots={application.availableSlots} />
    </>
  )
}

export { DocumentEvaluationApplication }
