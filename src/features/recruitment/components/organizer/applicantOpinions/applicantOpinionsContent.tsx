'use client'

import { useParams } from 'next/navigation'
import { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs/tabs'
import { DocumentEvaluationApplication } from '@/features/recruitment/components/organizer/documentEvaluationApplication/documentEvaluationApplication'
import { getApplicantOpinionsSample } from '@/features/recruitment/mocks/applicantOpinionsSample'
import type { ApplicantOpinions } from '@/features/recruitment/types'
import { countEvaluated, isAllEvaluated } from '@/features/recruitment/utils/applicantOpinions'
import { ApplicantNavigation } from './applicantNavigation'
import { ApplicantOpinionsHeader } from './applicantOpinionsHeader'
import { EvaluatorMemoSection } from './evaluatorMemoSection'
import { OpinionScoreTable } from './opinionScoreTable'

// TODO: 운영진 의견 조회·최종 결과 저장 API 연결
function ApplicantOpinionsContent() {
  const { postingId, applicantId } = useParams<{ postingId: string; applicantId: string }>()

  // 이전·다음 지원자로 옮기면 결과 선택·메모 필터를 새로 시작
  return (
    <ApplicantOpinionsDetail
      key={applicantId}
      postingId={postingId}
      applicantId={applicantId}
      opinions={getApplicantOpinionsSample(applicantId)}
    />
  )
}

type ApplicantOpinionsDetailProps = {
  postingId: string
  applicantId: string
  opinions: ApplicantOpinions
}

function ApplicantOpinionsDetail({
  postingId,
  applicantId,
  opinions,
}: ApplicantOpinionsDetailProps) {
  const [result, setResult] = useState(opinions.result)
  const { evaluators } = opinions
  const isEvaluationComplete = isAllEvaluated(evaluators)
  const evaluatorCountLabel = isEvaluationComplete
    ? `${evaluators.length}명`
    : `${countEvaluated(evaluators)}/${evaluators.length}명`
  const navigation = (
    <ApplicantNavigation
      postingId={postingId}
      order={opinions.order}
      totalCount={opinions.totalCount}
      previousApplicantId={opinions.previousApplicantId}
      nextApplicantId={opinions.nextApplicantId}
    />
  )

  return (
    <>
      <ApplicantOpinionsHeader
        postingId={postingId}
        name={opinions.name}
        positionName={opinions.positionName}
        rank={opinions.rank}
        totalCount={opinions.totalCount}
        averageScore={opinions.averageScore}
        result={result}
        isResultConfirmed={opinions.isResultConfirmed}
        isResultLocked={!isEvaluationComplete}
        onResultChange={setResult}
      />
      <Tabs defaultValue="evaluations" className="flex flex-col gap-gap-xl">
        <TabsList
          aria-label="운영진 의견"
          className="relative before:absolute before:inset-x-0 before:bottom-0 before:border-b before:border-neutral-subtle"
        >
          <TabsTrigger value="evaluations">운영진 평가 {evaluatorCountLabel}</TabsTrigger>
          <TabsTrigger value="application">지원서</TabsTrigger>
        </TabsList>
        <TabsContent value="evaluations" className="flex flex-col gap-gap-xl">
          <section aria-labelledby="opinion-score-title" className="flex flex-col gap-gap-m">
            <h2 id="opinion-score-title" className="text-body1 font-semibold text-neutral">
              문항별 점수
            </h2>
            <OpinionScoreTable
              questions={opinions.questions}
              evaluators={evaluators}
              averageScore={opinions.averageScore}
            />
          </section>
          <EvaluatorMemoSection evaluators={evaluators} />
          {navigation}
        </TabsContent>
        <TabsContent value="application" className="flex flex-col gap-gap-l">
          <DocumentEvaluationApplication postingId={postingId} applicationId={applicantId} />
          {navigation}
        </TabsContent>
      </Tabs>
    </>
  )
}

export { ApplicantOpinionsContent }
