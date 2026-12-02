import { useState, type ChangeEvent, type ClipboardEvent, type KeyboardEvent } from 'react'
import { useController, type Control } from 'react-hook-form'
import { useCheckOrganizationNameMutation } from '@/features/organization/api/queries'
import type { OrganizationRegisterValues } from '@/features/organization/types'
import { ERROR_TOAST, useToast } from '@/providers/toastProvider'

const NAME_MAX_LENGTH = 30
const NAME_TAKEN_MESSAGE = '이미 등록된 단체 이름이에요.'
const NAME_LIMIT_MESSAGE = `최대 ${NAME_MAX_LENGTH}자까지 입력할 수 있어요.`
const NAME_AVAILABLE_MESSAGE = '사용 가능한 단체 이름이에요.'

// 선택한 글자를 바꿔 넣는 입력은 길이가 늘지 않아 제외
function getRemainingLength(input: HTMLInputElement) {
  const selectedLength = (input.selectionEnd ?? 0) - (input.selectionStart ?? 0)
  return NAME_MAX_LENGTH - (input.value.length - selectedLength)
}

// 글자를 넣는 키인지, 한글 조합 입력은 key가 Process
function isTextKey(event: KeyboardEvent<HTMLInputElement>) {
  if (event.ctrlKey || event.metaKey || event.altKey) {
    return false
  }
  return event.key.length === 1 || event.key === 'Process' || event.nativeEvent.isComposing
}

type UseOrganizationNameCheckOptions = {
  control: Control<OrganizationRegisterValues>
  // 심사 요청에서 이미 있다고 거절된 이름
  rejectedName: string | null
}

// 이름마다 확인은 한 번, 통과하면 버튼 대신 사용 가능 표시, 이름을 고치면 다시 확인
function useOrganizationNameCheck({ control, rejectedName }: UseOrganizationNameCheckOptions) {
  const { field: nameField } = useController({ control, name: 'name' })
  const { field: checkedNameField } = useController({ control, name: 'checkedName' })
  const checkMutation = useCheckOrganizationNameMutation()
  const { showToast } = useToast()
  // 이미 있다고 확인한 이름, 같은 이름으로 다시 확인하지 않음
  const [takenName, setTakenName] = useState(rejectedName)
  // 30자에서 더 입력하려 했는지, 글자를 지우면 해제
  const [isOverLimit, setIsOverLimit] = useState(false)

  const name = nameField.value.trim()
  const isChecked = checkedNameField.value !== null && checkedNameField.value === name
  const isTaken = takenName !== null && takenName === name
  const isChecking = checkMutation.isPending
  const canCheck = name !== '' && !isChecked && !isTaken && !isChecking && !isOverLimit

  // 방금 한 입력에 대한 안내라 글자 수 안내를 먼저 보여 줌
  let errorMessage: string | undefined
  if (isOverLimit) {
    errorMessage = NAME_LIMIT_MESSAGE
  } else if (isTaken) {
    errorMessage = NAME_TAKEN_MESSAGE
  }

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.value.length < NAME_MAX_LENGTH) {
      setIsOverLimit(false)
    }
    nameField.onChange(event.target.value)
  }

  // 입력칸 maxLength가 막는 31번째 글자 입력을 감지
  function handleNameKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (isTextKey(event) && getRemainingLength(event.currentTarget) <= 0) {
      setIsOverLimit(true)
    }
  }

  function handleNamePaste(event: ClipboardEvent<HTMLInputElement>) {
    const pastedLength = event.clipboardData.getData('text').length
    if (pastedLength > getRemainingLength(event.currentTarget)) {
      setIsOverLimit(true)
    }
  }

  function handleCheck() {
    const requestedName = name
    checkMutation.mutate(requestedName, {
      onSuccess: (isAvailable) => {
        if (isAvailable) {
          checkedNameField.onChange(requestedName)
          return
        }
        setTakenName(requestedName)
      },
      onError: () => showToast(ERROR_TOAST.temporary),
    })
  }

  return {
    nameField,
    isChecked,
    isChecking,
    canCheck,
    maxLength: NAME_MAX_LENGTH,
    errorMessage,
    checkStatus: isChecked ? NAME_AVAILABLE_MESSAGE : '',
    handleNameChange,
    handleNameKeyDown,
    handleNamePaste,
    handleCheck,
  }
}

export { useOrganizationNameCheck }
