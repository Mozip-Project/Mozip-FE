'use client'

import { useRef, type ReactNode } from 'react'
import ArrowDownIcon from '@/assets/icons/arrowDown.svg'
import ArrowUpIcon from '@/assets/icons/arrowUp.svg'
import TrashIcon from '@/assets/icons/trash.svg'
import { ActionMenu } from '@/components/ui/ActionMenu/actionMenu'
import { DropdownMenuItem } from '@/components/ui/DropdownMenu/dropdownMenu'
import { useQuestionList } from '@/features/posting/hooks/useQuestionList'
import type { PostingCreateValues } from '@/features/posting/schemas/postingCreateValues'
import {
  hasQuestionIssue,
  QUESTION_TYPES,
  type PostingQuestion,
} from '@/features/posting/schemas/postingFormSchema'
import type { QuestionTemplateId } from '@/features/posting/utils/postingQuestions'
import { useDragAutoScroll } from '@/hooks/useDragAutoScroll'
import { useDragReorder } from '@/hooks/useDragReorder'
import { cn } from '@/lib/utils'
import { FILE_TYPE_LABEL, QUESTION_TYPE_META } from '../questionTypes'
import { ActivityAnswerPreview } from './activityAnswerPreview'
import { FileAnswerPreview } from './fileAnswerPreview'
import { QuestionCard } from './questionCard'
import { QuestionSettings } from './questionSettings'
import { TemplateMenu } from './templateMenu'
import type { Control } from 'react-hook-form'

// 지원서 첨부 서버 제한(APPLICATION_ATTACHMENT)과 같은 값
const FILE_PREVIEW_MAX_SIZE_BYTES = 20 * 1024 * 1024
const QUESTION_MENU_OFFSET_PX = 6
const EMPTY_TITLE_TEXT = '질문을 작성해 주세요'

type QuestionBuilderProps = {
  control: Control<PostingCreateValues>
  setIndex: number
  revealedQuestionId: string | null
  shouldMarkIssues: boolean
  tabs: ReactNode
  profilePhotoField: ReactNode
}

function QuestionBuilder({
  control,
  setIndex,
  revealedQuestionId,
  shouldMarkIssues,
  tabs,
  profilePhotoField,
}: QuestionBuilderProps) {
  const {
    fields,
    questions,
    selectedIndex,
    addedId,
    revealedId,
    moveMessage,
    addQuestion,
    addTemplateQuestions,
    selectQuestion,
    moveQuestion,
    removeQuestion,
  } = useQuestionList({ control, setIndex, revealedQuestionId })
  const addBarRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const drag = useDragReorder({ listRef, onMove: moveQuestion })
  // 위쪽은 고정된 문항 추가 줄 아래부터 스크롤 구간
  useDragAutoScroll(drag.isDragging, addBarRef)
  const templateFocusIndexRef = useRef<number | null>(null)

  function handleApplyTemplate(templateId: QuestionTemplateId) {
    templateFocusIndexRef.current = addTemplateQuestions(templateId)
  }

  // 아래에 붙은 문항이 화면 밖일 수 있어 메뉴가 닫힐 때 추가된 첫 문항으로 포커스 이동
  function handleTemplateMenuCloseAutoFocus(event: Event) {
    const focusIndex = templateFocusIndexRef.current
    templateFocusIndexRef.current = null
    const firstAddedCard = focusIndex === null ? null : getCardButton(focusIndex)
    if (firstAddedCard) {
      event.preventDefault()
      firstAddedCard.focus()
    }
  }

  function getCardButton(index: number) {
    return listRef.current?.children.item(index)?.querySelector<HTMLElement>('[aria-pressed]')
  }

  return (
    <div className="flex flex-col gap-gap-xl">
      {/* 공고 작성 고정 바 바로 아래에 고정, 오른쪽 배경 연장은 설정 패널 그림자 가림 */}
      <div
        ref={addBarRef}
        className="sticky-below-gnb z-10 flex items-end justify-between border-b border-neutral-subtle bg-layer-default shadow-[24px_0_0_var(--background-color-layer-default)] [--sticky-offset:var(--sticky-top-bar-height)]"
      >
        {tabs || <span />}
        <div className="flex items-center gap-gap-xs pb-1.5">
          <div className="flex items-center gap-gap-xxs">
            {QUESTION_TYPES.map((type) => {
              const { label, Icon } = QUESTION_TYPE_META[type]

              return (
                <button
                  key={type}
                  type="button"
                  aria-label={`${label} 문항 추가`}
                  onClick={() => addQuestion(type)}
                  className="flex cursor-pointer items-center gap-1.5 rounded-m px-padding-s py-padding-xs text-label2 font-semibold text-neutral outline-none focus-visible:outline-2 focus-visible:outline-focus-ring focus-visible:outline-solid"
                >
                  <Icon aria-hidden className="size-4 shrink-0 text-neutral-muted" />
                  {label}
                </button>
              )
            })}
          </div>
          <span aria-hidden className="h-4 w-px bg-(--border-color-neutral-weak)" />
          <TemplateMenu
            onSelect={handleApplyTemplate}
            onCloseAutoFocus={handleTemplateMenuCloseAutoFocus}
          />
        </div>
      </div>
      <div className="flex flex-col gap-gap-l">
        {profilePhotoField}
        {/* 설정 패널은 선택한 카드 높이에 맞춰 오른쪽 여백에 배치 */}
        <ol
          ref={listRef}
          aria-label="지원서 문항"
          onDragOver={drag.handleDragOver}
          onDrop={drag.handleDrop}
          className="flex flex-col gap-gap-l pr-[calc(--spacing(100)+var(--spacing-gap-xl))]"
        >
          {fields.map((field, index) => {
            const question = questions[index] ?? field
            const isSelected = index === selectedIndex
            const isLast = index === fields.length - 1

            return (
              <li key={field.fieldKey} className="relative">
                {drag.isDropTarget(index) && <DropIndicator position="before" />}
                {/* 설정 패널 입력의 글자 선택을 막지 않도록 카드만 드래그 대상 */}
                <div
                  draggable
                  onDragStart={(event) => drag.handleDragStart(event, index)}
                  onDragEnd={drag.handleDragEnd}
                >
                  <QuestionCard
                    index={index + 1}
                    title={question.title.trim() || EMPTY_TITLE_TEXT}
                    description={question.description.trim() || undefined}
                    required={question.isRequired}
                    isSelected={isSelected}
                    // 방금 추가한 문항은 표시 미룸
                    hasIssue={
                      shouldMarkIssues && field.id !== addedId && hasQuestionIssue(question)
                    }
                    onSelect={() => selectQuestion(field.id)}
                    actions={
                      isSelected && (
                        <ActionMenu
                          label={`Q${index + 1} 문항 메뉴`}
                          sideOffset={QUESTION_MENU_OFFSET_PX}
                        >
                          {/* 드래그를 못 쓰는 키보드 사용자용 순서 변경 */}
                          <DropdownMenuItem
                            disabled={index === 0}
                            onSelect={() => moveQuestion(index, index - 1)}
                          >
                            <ArrowUpIcon aria-hidden />
                            위로 이동
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            disabled={isLast}
                            onSelect={() => moveQuestion(index, index + 1)}
                          >
                            <ArrowDownIcon aria-hidden />
                            아래로 이동
                          </DropdownMenuItem>
                          <DropdownMenuItem onSelect={() => removeQuestion(index)}>
                            <TrashIcon aria-hidden />
                            질문 삭제
                          </DropdownMenuItem>
                        </ActionMenu>
                      )
                    }
                  >
                    <QuestionAnswerPreview question={question} />
                  </QuestionCard>
                </div>
                {isLast && drag.isDropTarget(fields.length) && <DropIndicator position="after" />}
                {isSelected && (
                  // 목록보다 길어진 패널이 화면 끝에 붙지 않도록 페이지 아래 여백만큼 확보
                  <div className="absolute top-0 left-[calc(100%+var(--spacing-gap-xl))] pb-(--page-padding-bottom)">
                    <QuestionSettings
                      key={field.id}
                      control={control}
                      setIndex={setIndex}
                      questionIndex={index}
                      type={question.type}
                      shouldFocusTitle={field.id === addedId}
                      shouldFocusIssue={field.id === revealedId}
                    />
                  </div>
                )}
              </li>
            )
          })}
        </ol>
        <p role="status" className="sr-only">
          {moveMessage}
        </p>
      </div>
    </div>
  )
}

// 문항 사이 간격 가운데에 놓일 자리 표시
function DropIndicator({ position }: { position: 'before' | 'after' }) {
  return (
    <span
      aria-hidden
      className={cn(
        'absolute inset-x-0 h-0.5 rounded-full bg-brand-solid',
        position === 'before'
          ? '-top-[calc(var(--spacing-gap-l)/2+1px)]'
          : '-bottom-[calc(var(--spacing-gap-l)/2+1px)]',
      )}
    />
  )
}

function QuestionAnswerPreview({ question }: { question: PostingQuestion }) {
  switch (question.type) {
    case 'text':
      return (
        <>
          <p className="text-body2 font-normal text-placeholder">지원자 답변이 여기에 표시돼요</p>
          <p className="flex justify-end text-caption1">
            <span className="font-semibold text-neutral-muted">0</span>
            <span className="font-medium text-disabled">/{Number(question.maxLength) || 0}자</span>
          </p>
        </>
      )
    case 'activity':
      return <ActivityAnswerPreview fields={question.activityFields} />
    case 'file': {
      // 고른 형식이 없으면 안내 문구 없음
      const fileTypeLabels = question.fileTypes
        .map((fileType) => FILE_TYPE_LABEL[fileType])
        .join(', ')

      return (
        <FileAnswerPreview
          acceptedTypes={[]}
          maxSizeBytes={FILE_PREVIEW_MAX_SIZE_BYTES}
          fileDescription="20MB 이하"
          guide={fileTypeLabels ? `${fileTypeLabels}만 업로드 가능합니다` : undefined}
          hasFileUpload={question.acceptsFile}
          hasLinkInput={question.acceptsLink}
        />
      )
    }
  }
}

export { QuestionBuilder }
