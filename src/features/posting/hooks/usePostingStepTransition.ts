import { useEffectEvent, useLayoutEffect, useState } from 'react'
import type { PostingCreateValues } from '@/features/posting/schemas/postingCreateValues'
import { filterDatesInInterviewPeriod } from '@/features/posting/utils/interviewPeriod'
import type { PostingCreateStep } from '@/features/posting/utils/postingCreateSteps'
import {
  DEFAULT_QUESTION_TITLES,
  resizeQuestionSets,
} from '@/features/posting/utils/postingQuestions'
import { useToast } from '@/providers/toastProvider'
import { getSlotDate } from '@/utils/timeSlot'
import type { UseFormGetValues, UseFormSetValue } from 'react-hook-form'

type UsePostingStepTransitionParams = {
  steps: readonly PostingCreateStep[]
  // 주소에서 읽은 단계, 정리를 마친 뒤에 화면 단계로 반영
  requestedStepIndex: number
  getValues: UseFormGetValues<PostingCreateValues>
  setValue: UseFormSetValue<PostingCreateValues>
  // 처음 열 때를 포함해 단계에 들어올 때마다 호출
  onStepEnter: (stepId: PostingCreateStep['id']) => void
}

// 정리 전 값으로 지원서 양식·면접 시간 화면이 먼저 그려지지 않도록 정리를 마친 단계만 반환
function usePostingStepTransition({
  steps,
  requestedStepIndex,
  getValues,
  setValue,
  onStepEnter,
}: UsePostingStepTransitionParams) {
  const { showToast } = useToast()
  const [stepIndex, setStepIndex] = useState(requestedStepIndex)

  // 지원서 양식으로 들어갈 때 포지션 수에 맞춰 문항 묶음 정리
  function syncQuestionSets() {
    const { questionSets, recruitType, positions } = getValues()
    const setCount = recruitType === 'position' ? positions.length : 1
    setValue('questionSets', resizeQuestionSets(questionSets, setCount))
    if (setCount > questionSets.length) {
      showToast({ title: `기본 문항 ${DEFAULT_QUESTION_TITLES.length}개를 추가했어요` })
    }
  }

  // 면접 시간 설정으로 들어갈 때 바뀐 발표일 기준으로 기간 밖 날짜와 그 날 시간 정리
  // 발표일이 없으면 면접 시간이 다 지워져 생략
  function syncInterviewSchedule() {
    const { interviewDates, interviewSlots, documentResultDate, finalResultDate } = getValues()
    if (!documentResultDate || !finalResultDate) {
      return
    }
    const dates = filterDatesInInterviewPeriod(interviewDates, documentResultDate, finalResultDate)
    setValue('interviewDates', dates)
    setValue(
      'interviewSlots',
      interviewSlots.filter((slot) => dates.includes(getSlotDate(slot))),
    )
  }

  // 앞 단계에서 지원서 양식·면접 시간 단계로 넘어갈 때 정리, 처음 열 때는 불러온 값 그대로
  const showRequestedStep = useEffectEvent((index: number) => {
    const requestedStepId = steps[index]?.id
    if (requestedStepId) {
      onStepEnter(requestedStepId)
    }
    if (index === stepIndex) {
      return
    }
    const formIndex = steps.findIndex((step) => step.id === 'form')
    if (stepIndex < formIndex && index >= formIndex) {
      syncQuestionSets()
    }
    const interviewIndex = steps.findIndex((step) => step.id === 'interview')
    if (interviewIndex !== -1 && stepIndex < interviewIndex && index >= interviewIndex) {
      syncInterviewSchedule()
    }
    setStepIndex(index)
    window.scrollTo({ top: 0 })
  })

  // 단계 클릭·다음 버튼·앞으로가기·뒤로가기 모두 주소가 바뀐 뒤 화면에 그려지기 전 처리
  useLayoutEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 주소(외부 값) 변경 후 그리기 전에 정리해야 해서 사용
    showRequestedStep(requestedStepIndex)
  }, [requestedStepIndex])

  return stepIndex
}

export { usePostingStepTransition }
