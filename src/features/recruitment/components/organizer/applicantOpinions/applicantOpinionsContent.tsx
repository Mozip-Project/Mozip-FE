'use client'

import { useParams, useSearchParams } from 'next/navigation'
import { useRef, useState } from 'react'
import { scrollToStickyBarTop, StickyTopBar } from '@/components/ui/StickyTopBar/stickyTopBar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs/tabs'
import { useRecruitmentPostingQuery } from '@/features/recruitment/api/organizer/queries'
import { DocumentEvaluationApplication } from '@/features/recruitment/components/organizer/documentEvaluationApplication/documentEvaluationApplication'
import { useApplicantOpinions } from '@/features/recruitment/hooks/useApplicantOpinions'
import type {
  AdjacentApplicant,
  ApplicantOpinions,
  DocumentResult,
  DocumentResultQuery,
} from '@/features/recruitment/types/documentResult'
import { countEvaluated, isAllEvaluated } from '@/features/recruitment/utils/applicantOpinions'
import { getDocumentResultPhase } from '@/features/recruitment/utils/applicantResult'
import {
  getApplicantOpinionsHref,
  getDocumentResultHref,
  parseDocumentResultQuery,
} from '@/features/recruitment/utils/documentResultQuery'
import { isOneOf } from '@/utils/isOneOf'
import { ApplicantNavigation } from './applicantNavigation'
import { ApplicantOpinionsHeader } from './applicantOpinionsHeader'
import { ApplicantOpinionsLoadError, ApplicantOpinionsSkeleton } from './applicantOpinionsStatus'
import { EvaluatorMemoSection } from './evaluatorMemoSection'
import { OpinionScoreTable } from './opinionScoreTable'

const OPINION_TABS = ['evaluations', 'application'] as const

type OpinionTab = (typeof OPINION_TABS)[number]

function ApplicantOpinionsContent() {
  const { postingId, applicantId } = useParams<{ postingId: string; applicantId: string }>()
  const summaryQuery = parseDocumentResultQuery(useSearchParams())
  const { data, isError, isNotFound, changeResult } = useApplicantOpinions(
    postingId,
    applicantId,
    summaryQuery,
  )
  const backHref = getDocumentResultHref(postingId, summaryQuery)

  if (isNotFound) {
    return <ApplicantOpinionsLoadError backHref={backHref} kind="notFound" />
  }
  if (isError) {
    return <ApplicantOpinionsLoadError backHref={backHref} kind="temporary" />
  }
  if (!data) {
    return <ApplicantOpinionsSkeleton />
  }

  // 이전·다음 지원자로 옮기면 탭·메모 필터를 새로 시작
  return (
    <ApplicantOpinionsDetail
      key={applicantId}
      postingId={postingId}
      applicantId={applicantId}
      summaryQuery={summaryQuery}
      opinions={data}
      onResultChange={changeResult}
    />
  )
}

type ApplicantOpinionsDetailProps = {
  postingId: string
  applicantId: string
  // 취합에서 보던 조건, 뒤로 가기·이전·다음이 같은 목록 기준
  summaryQuery: DocumentResultQuery
  opinions: ApplicantOpinions
  onResultChange: (result: DocumentResult) => void
}

function ApplicantOpinionsDetail({
  postingId,
  applicantId,
  summaryQuery,
  opinions,
  onResultChange,
}: ApplicantOpinionsDetailProps) {
  function getAdjacentHref(adjacent: AdjacentApplicant | null) {
    return adjacent
      ? getApplicantOpinionsHref(postingId, adjacent.applicantId, {
          ...summaryQuery,
          page: adjacent.page,
        })
      : null
  }

  // 서류 평가하기 읽기 전용과 같은 기준, 결과를 확정한 공고는 결과 선택 대신 배지
  const { data: posting } = useRecruitmentPostingQuery(postingId)
  const isResultConfirmed = Boolean(posting?.docResultConfirmedAt)
  // 서류 평가 단계 전에는 서버가 결과 지정을 받지 않음
  const isBeforeReview =
    posting !== undefined &&
    getDocumentResultPhase(posting.status, posting.docResultConfirmedAt ?? null) === 'beforeReview'
  const [tab, setTab] = useState<OpinionTab>('evaluations')
  const tabsRef = useRef<HTMLDivElement>(null)
  const { evaluators } = opinions
  const isEvaluationComplete = isAllEvaluated(evaluators)
  const evaluatorCountLabel = isEvaluationComplete
    ? `${evaluators.length}명`
    : `${countEvaluated(evaluators)}/${evaluators.length}명`
  const navigation = (
    <ApplicantNavigation
      order={opinions.order}
      totalCount={opinions.totalCount}
      previousHref={getAdjacentHref(opinions.previousApplicant)}
      nextHref={getAdjacentHref(opinions.nextApplicant)}
    />
  )

  // 고정된 채 탭을 바꾸면 새 탭 내용 맨 위가 고정 영역 바로 아래 오도록 스크롤
  function handleTabChange(value: string) {
    if (!isOneOf(OPINION_TABS, value)) {
      return
    }
    if (tabsRef.current) {
      scrollToStickyBarTop(tabsRef.current)
    }
    setTab(value)
  }

  return (
    <Tabs
      ref={tabsRef}
      value={tab}
      onValueChange={handleTabChange}
      className="flex flex-col gap-gap-xl"
    >
      {/* 아래 간격을 배경으로 가리되 1px 덜 가려 카드 윗선이 덮이지 않게 */}
      <StickyTopBar className="-mb-[calc(var(--spacing-gap-xl)-1px)] flex flex-col gap-gap-xl pb-[calc(var(--spacing-gap-xl)-1px)]">
        <ApplicantOpinionsHeader
          backHref={getDocumentResultHref(postingId, summaryQuery)}
          name={opinions.name}
          photoUrl={opinions.photoUrl}
          positionName={opinions.positionName}
          rank={opinions.rank}
          applicantCount={opinions.applicantCount}
          averageScore={opinions.averageScore}
          result={opinions.result}
          isResultConfirmed={isResultConfirmed}
          isResultLocked={isBeforeReview || !isEvaluationComplete}
          onResultChange={onResultChange}
        />
        <TabsList
          aria-label="운영진 의견"
          className="relative before:absolute before:inset-x-0 before:bottom-0 before:border-b before:border-neutral-subtle"
        >
          <TabsTrigger value="evaluations">운영진 평가 {evaluatorCountLabel}</TabsTrigger>
          <TabsTrigger value="application">지원서</TabsTrigger>
        </TabsList>
      </StickyTopBar>
      <div data-sticky-bar-content="">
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
      </div>
    </Tabs>
  )
}

export { ApplicantOpinionsContent }
