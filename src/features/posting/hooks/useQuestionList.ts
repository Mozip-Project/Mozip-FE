import { useState } from 'react'
import { useFieldArray, useWatch, type Control } from 'react-hook-form'
import type { PostingCreateValues } from '@/features/posting/schemas/postingCreateValues'
import type { PostingQuestion } from '@/features/posting/schemas/postingFormSchema'
import {
  createQuestion,
  createTemplateQuestions,
  type QuestionTemplateId,
} from '@/features/posting/utils/postingQuestions'

type UseQuestionListParams = {
  control: Control<PostingCreateValues>
  // 포지션별 모집의 탭 순서, 통합 모집은 0
  setIndex: number
  revealedQuestionId?: string | null
}

function useQuestionList({ control, setIndex, revealedQuestionId = null }: UseQuestionListParams) {
  const name = `questionSets.${setIndex}.questions` as const
  const { fields, append, remove, move } = useFieldArray({ control, name, keyName: 'fieldKey' })
  const questions = useWatch({ control, name })
  const [selectedId, setSelectedId] = useState<string | null>(revealedQuestionId)
  // 다른 문항을 고르거나 추가하면 해제
  const [revealedId, setRevealedId] = useState<string | null>(revealedQuestionId)
  // 방금 추가한 문항은 설정 패널의 질문 입력으로 포커스
  const [addedId, setAddedId] = useState<string | null>(null)
  const [moveMessage, setMoveMessage] = useState('')
  // 처음엔 선택 ID가 없어 첫 문항을 선택으로 봄
  const selectedIndex = Math.max(
    0,
    fields.findIndex((field) => field.id === selectedId),
  )

  function addQuestion(type: PostingQuestion['type']) {
    const question = createQuestion(type)
    append(question)
    setSelectedId(question.id)
    setAddedId(question.id)
    setRevealedId(null)
  }

  // 추가된 첫 문항의 순서를 돌려줘 호출부가 포커스를 옮김
  function addTemplateQuestions(templateId: QuestionTemplateId) {
    const templateQuestions = createTemplateQuestions(templateId)
    const firstAddedIndex = fields.length
    append(templateQuestions)
    setSelectedId(templateQuestions[0]?.id ?? null)
    setRevealedId(null)
    return firstAddedIndex
  }

  function selectQuestion(questionId: string) {
    setSelectedId(questionId)
    setAddedId(null)
    setRevealedId(null)
  }

  function moveQuestion(fromIndex: number, toIndex: number) {
    if (toIndex === fromIndex || toIndex < 0 || toIndex >= fields.length) {
      return
    }
    // 옮긴 뒤에도 같은 문항이 선택되게 ID로 고정
    setSelectedId(fields[selectedIndex]?.id ?? null)
    move(fromIndex, toIndex)
    setMoveMessage(`Q${fromIndex + 1} 문항을 Q${toIndex + 1} 자리로 옮겼어요`)
  }

  return {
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
    removeQuestion: remove,
  }
}

export { useQuestionList }
