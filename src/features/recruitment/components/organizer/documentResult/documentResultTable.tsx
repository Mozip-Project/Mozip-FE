import Link from 'next/link'
import ChevronRightIcon from '@/assets/icons/chevronRight.svg'
import { InfoPopover } from '@/components/ui/InfoPopover/infoPopover'
import { TableCell, TableHeadAction, TableHeadCell } from '@/components/ui/Table/table'
import {
  DocumentResultBadge,
  DocumentResultSelector,
} from '@/features/recruitment/components/organizer/documentResultControls'
import {
  DOCUMENT_RESULT_PAGE_SIZE,
  DOCUMENT_RESULTS,
  type DocumentResult,
  type DocumentResultApplicant,
} from '@/features/recruitment/types/documentResult'
import { cn } from '@/lib/utils'
import { OpinionBar } from './opinionBar'
import type { Route } from 'next'
import type { ReactNode } from 'react'

const TABLE_LABEL = '서류 평가 취합 결과'
const ROW_CLASS = 'flex items-center gap-gap-m px-padding-l py-padding-s'
const COLUMN_CLASS = {
  rank: 'w-9 shrink-0',
  name: 'w-32 shrink-0',
  position: 'w-18 shrink-0',
  opinion: 'w-34 shrink-0',
  score: 'min-w-24 flex-1',
  result: 'w-[309px] shrink-0',
}
// 순위·평균이 아직 없을 때 표시
const EMPTY_VALUE = '–'
const SKELETON_ROW_KEYS = Array.from({ length: DOCUMENT_RESULT_PAGE_SIZE }, (_, index) => index)

type DocumentResultTableProps = {
  getApplicantHref: (applicantId: string) => Route
  isConfirmed: boolean
  // 서류 평가 단계 전에는 결과 선택 막음
  isBeforeReview: boolean
  hasPositions: boolean
  applicants: readonly DocumentResultApplicant[]
  onResultChange: (applicantId: string, result: DocumentResult) => void
  // 지원자가 0명일 때만 표시
  emptyState: ReactNode
}

// 확정 전에는 결과 선택, 확정 후에는 확정 배지, 행을 누르면 운영진 의견 페이지
function DocumentResultTable({
  getApplicantHref,
  isConfirmed,
  isBeforeReview,
  hasPositions,
  applicants,
  onResultChange,
  emptyState,
}: DocumentResultTableProps) {
  return (
    <div className="relative overflow-x-auto bg-layer-default">
      {/* 고정 열 폭 합계, 좁은 화면에서는 표 안 가로 스크롤 */}
      <div className="min-w-[877px]">
        <div role="table" aria-label={TABLE_LABEL} aria-busy={false} data-slot="result-table">
          <TableHead hasPositions={hasPositions} />

          {applicants.map((applicant) => {
            const { id, name, positionName, rank, opinionCounts, averageScore, result } = applicant

            return (
              <div
                key={id}
                role="row"
                data-slot="result-table-row"
                className={cn(
                  ROW_CLASS,
                  'relative min-h-16 border-t border-neutral-subtle bg-layer-default',
                  'transition-colors duration-100 ease-out hover:bg-layer-default-pressed motion-reduce:transition-none',
                )}
              >
                <span
                  role="cell"
                  className={cn(COLUMN_CLASS.rank, 'text-label1 font-medium text-neutral-subtle')}
                >
                  {rank ?? EMPTY_VALUE}
                </span>

                <TableCell type="name" className={COLUMN_CLASS.name}>
                  {name}
                </TableCell>

                {hasPositions ? (
                  <TableCell type="text" className={COLUMN_CLASS.position}>
                    {positionName ?? ''}
                  </TableCell>
                ) : (
                  <span aria-hidden className={COLUMN_CLASS.position} />
                )}

                {/* 행 링크 위에서 툴팁·결과 선택을 쓰도록 위로 올림 */}
                <span
                  role="cell"
                  className={cn(COLUMN_CLASS.opinion, 'relative z-1 flex items-center')}
                >
                  <OpinionBar opinionCounts={opinionCounts} />
                </span>

                {/* 만점은 헤더에 표기, 셀에는 숫자만 */}
                <span
                  role="cell"
                  className={cn(COLUMN_CLASS.score, 'text-headline1 font-semibold text-neutral')}
                >
                  {averageScore?.toFixed(1) ?? EMPTY_VALUE}
                </span>

                <span
                  role="cell"
                  className={cn(COLUMN_CLASS.result, 'flex items-center justify-between')}
                >
                  {isConfirmed ? (
                    result && <DocumentResultBadge result={result} />
                  ) : (
                    <span className="relative z-1">
                      {/* TODO: 평가 진행 중이라 선택할 수 없는 이유 안내 디자인 확인 필요 */}
                      <DocumentResultSelector
                        data-track-target="doc_result_change"
                        aria-label={`${name} 최종 결과`}
                        value={result}
                        disabled={isBeforeReview || !applicant.isEvaluationComplete}
                        onValueChange={(nextResult) => onResultChange(id, nextResult)}
                      />
                    </span>
                  )}
                  <Link
                    href={getApplicantHref(id)}
                    aria-label={`${name} 운영진 의견 보기`}
                    className="rounded-xs outline-none after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring focus-visible:outline-solid"
                  >
                    <ChevronRightIcon aria-hidden className="size-5 text-neutral-faint" />
                  </Link>
                </span>
              </div>
            )
          })}
        </div>

        {applicants.length === 0 && emptyState}
      </div>
    </div>
  )
}

function TableHead({ hasPositions }: { hasPositions: boolean }) {
  return (
    <div role="row" className={cn(ROW_CLASS, 'bg-neutral-weak')}>
      <TableHeadCell className={COLUMN_CLASS.rank}>순위</TableHeadCell>
      <TableHeadCell className={COLUMN_CLASS.name}>지원자</TableHeadCell>
      {hasPositions ? (
        <TableHeadCell className={COLUMN_CLASS.position}>포지션</TableHeadCell>
      ) : (
        <span aria-hidden className={COLUMN_CLASS.position} />
      )}
      <TableHeadCell
        className={COLUMN_CLASS.opinion}
        actions={
          <InfoPopover
            trigger={<TableHeadAction icon="info" label="평가자 의견 설명 보기" />}
            title="평가자 의견"
            description="운영진이 남긴 합격 · 보류 · 불합격 의견 비율이에요. 막대에 마우스를 올리면 의견별 인원을 볼 수 있어요."
            side="bottom"
            align="start"
            sideOffset={10}
            className="w-90"
          />
        }
      >
        평가자 의견
      </TableHeadCell>
      <TableHeadCell className={COLUMN_CLASS.score}>평균 (5점 만점)</TableHeadCell>
      <TableHeadCell className={COLUMN_CLASS.result}>최종 결과</TableHeadCell>
    </div>
  )
}

// 데이터 요청이 300ms를 넘길 때만 보이도록 호출자가 지연 표시, 첫 진입은 포지션 있는 공고 기준
function DocumentResultSkeletonTable({ hasPositions = true }: { hasPositions?: boolean }) {
  return (
    <div className="relative overflow-x-auto bg-layer-default">
      <div className="min-w-[877px]">
        <div role="table" aria-label={TABLE_LABEL} aria-busy={true} data-slot="result-table">
          <TableHead hasPositions={hasPositions} />

          {SKELETON_ROW_KEYS.map((key) => (
            <div
              key={key}
              aria-hidden
              data-slot="result-table-skeleton-row"
              className={cn(ROW_CLASS, 'h-16 border-t border-neutral-subtle bg-layer-default')}
            >
              <span className={cn(COLUMN_CLASS.rank, 'flex items-center')}>
                <span className="skeleton-bar h-3.5 w-4 rounded-full" />
              </span>
              <span className={cn(COLUMN_CLASS.name, 'flex items-center gap-gap-s')}>
                <span className="skeleton-bar size-7 rounded-full" />
                <span className="skeleton-bar h-3.5 w-14 rounded-full" />
              </span>
              <span className={cn(COLUMN_CLASS.position, 'flex items-center')}>
                {hasPositions && <span className="skeleton-bar h-5 w-10 rounded-xs" />}
              </span>
              <span className={cn(COLUMN_CLASS.opinion, 'flex items-center')}>
                <span className="skeleton-bar h-1.5 w-30 rounded-full" />
              </span>
              <span className={cn(COLUMN_CLASS.score, 'flex items-center')}>
                <span className="skeleton-bar h-4.5 w-8 rounded-full" />
              </span>
              <span className={cn(COLUMN_CLASS.result, 'flex items-center gap-gap-xs')}>
                {DOCUMENT_RESULTS.map((result) => (
                  <span key={result} className="skeleton-bar h-8 w-19 rounded-m" />
                ))}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export { DocumentResultSkeletonTable, DocumentResultTable }
