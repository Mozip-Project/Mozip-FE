import { Fragment } from 'react'
import { canMoveToStep, type StepNavigationState } from '@/utils/stepNavigation'
import { StepItem, type StepItemState } from './stepItem'

type StepListStep = {
  id: string
  label: string
}

type StepListSelection = Omit<StepNavigationState, 'currentIndex'> & {
  onSelect: (index: number) => void
  // 이동 조건을 만족해도 막을 단계
  isStepLocked?: (index: number) => boolean
}

type StepListProps = {
  label: string
  steps: readonly StepListStep[]
  currentIndex: number
  stepSelection?: StepListSelection
}

function getStepState(index: number, currentIndex: number): StepItemState {
  if (index < currentIndex) {
    return 'done'
  }
  return index === currentIndex ? 'current' : 'upcoming'
}

function canSelectStep(index: number, currentIndex: number, stepSelection?: StepListSelection) {
  if (!stepSelection || stepSelection.isStepLocked?.(index)) {
    return false
  }
  return canMoveToStep(index, { ...stepSelection, currentIndex })
}

function StepList({ label, steps, currentIndex, stepSelection }: StepListProps) {
  return (
    <ol aria-label={label} className="flex items-center gap-gap-s">
      {steps.map((step, index) => (
        <Fragment key={step.id}>
          {index > 0 && <li aria-hidden className="w-6 shrink-0 border-t border-neutral-weak" />}
          <StepItem
            number={index + 1}
            label={step.label}
            state={getStepState(index, currentIndex)}
            onSelect={
              stepSelection && canSelectStep(index, currentIndex, stepSelection)
                ? () => stepSelection.onSelect(index)
                : undefined
            }
          />
        </Fragment>
      ))}
    </ol>
  )
}

export { StepList }
export type { StepListProps, StepListSelection, StepListStep }
