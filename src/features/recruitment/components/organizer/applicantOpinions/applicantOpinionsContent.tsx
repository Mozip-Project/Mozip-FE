'use client'

import { useParams } from 'next/navigation'
import { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs/tabs'
import { getApplicantOpinionsSample } from '@/features/recruitment/mocks/applicantOpinionsSample'
import { ApplicantNavigation } from './applicantNavigation'
import { ApplicantOpinionsHeader } from './applicantOpinionsHeader'
import { EvaluatorMemoSection } from './evaluatorMemoSection'
import { OpinionScoreTable } from './opinionScoreTable'

// TODO: 운영진 의견 조회·최종 결과 저장 API 연결, 지원서 탭 구현
function ApplicantOpinionsContent() {
  const { postingId, applicantId } = useParams<{ postingId: string; applicantId: string }>()
  const opinions = getApplicantOpinionsSample(applicantId)
  const [result, setResult] = useState(opinions.result)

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
        onResultChange={setResult}
      />
      <Tabs defaultValue="evaluations" className="flex flex-col gap-gap-xl">
        <TabsList
          aria-label="운영진 의견"
          className="relative before:absolute before:inset-x-0 before:bottom-0 before:border-b before:border-neutral-subtle"
        >
          <TabsTrigger value="evaluations">운영진 평가 {opinions.evaluators.length}명</TabsTrigger>
          <TabsTrigger value="application">지원서</TabsTrigger>
        </TabsList>
        <TabsContent value="evaluations" className="flex flex-col gap-gap-xl">
          <section aria-labelledby="opinion-score-title" className="flex flex-col gap-gap-m">
            <h2 id="opinion-score-title" className="text-body1 font-semibold text-neutral">
              문항별 점수
            </h2>
            <OpinionScoreTable
              questions={opinions.questions}
              evaluators={opinions.evaluators}
              averageScore={opinions.averageScore}
            />
          </section>
          <EvaluatorMemoSection evaluators={opinions.evaluators} />
          <ApplicantNavigation
            postingId={postingId}
            order={opinions.order}
            totalCount={opinions.totalCount}
            previousApplicantId={opinions.previousApplicantId}
            nextApplicantId={opinions.nextApplicantId}
          />
        </TabsContent>
      </Tabs>
    </>
  )
}

export { ApplicantOpinionsContent }
