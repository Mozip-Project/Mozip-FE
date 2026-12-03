'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useId, useLayoutEffect, useState, type ReactNode } from 'react'
import { useFieldArray, useForm, type Control } from 'react-hook-form'
import CloseIcon from '@/assets/icons/close.svg'
import PlusIcon from '@/assets/icons/plus.svg'
import { Button } from '@/components/ui/Button/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
} from '@/components/ui/Dialog/dialog'
import { TextField } from '@/components/ui/TextField/textField'
import type { PostingCreateValues } from '@/features/posting/schemas/postingCreateValues'
import {
  createPositionNameSchema,
  POSITION_NAME_MAX_LENGTH,
  type PositionNameValues,
} from '@/features/posting/schemas/postingMethodSchema'

const EMPTY_POSITION_NAME = { name: '' } satisfies PositionNameValues

type PositionFieldsProps = {
  control: Control<PostingCreateValues>
}

// TODO: MVP 범위 밖, 팀 설정(saveTeams)은 추후 연결. 등록된 팀(Organization.teams) 불러오기와 포지션 저장 시 teamId 전송
function PositionFields({ control }: PositionFieldsProps) {
  const titleId = useId()
  const { fields, append, remove } = useFieldArray({ control, name: 'positions' })
  const { remove: removeQuestionSet } = useFieldArray({ control, name: 'questionSets' })
  const positionNames = fields.map((field) => field.name)

  function handleAdd(name: string) {
    append({ name })
  }

  // 문항 묶음은 포지션 순서로 짝지어져 같은 위치도 함께 삭제
  function handleRemove(index: number) {
    remove(index)
    removeQuestionSet(index)
  }

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-gap-xl">
      <h2 id={titleId} className="text-heading2 font-semibold text-neutral">
        모집 포지션
      </h2>
      {fields.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-gap-s rounded-l bg-neutral-weak p-padding-xxl">
          <p className="text-body2 font-normal text-neutral-muted">추가한 포지션이 없어요</p>
          <PositionAddDialog existingNames={positionNames} onAdd={handleAdd}>
            <Button variant="secondary" size="s">
              <PlusIcon aria-hidden />
              포지션 추가
            </Button>
          </PositionAddDialog>
        </div>
      ) : (
        <div className="flex flex-col items-start gap-gap-m">
          <ul aria-labelledby={titleId} className="flex w-full flex-col gap-gap-m">
            {fields.map((field, index) => (
              <li
                key={field.id}
                className="flex items-center gap-gap-m rounded-l bg-layer-basement px-padding-m py-padding-s"
              >
                <span className="min-w-0 flex-1 text-body1 font-semibold break-words text-neutral">
                  {field.name}
                </span>
                <button
                  type="button"
                  aria-label={`${field.name} 삭제`}
                  onClick={() => handleRemove(index)}
                  className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-s text-neutral outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring focus-visible:outline-solid"
                >
                  <CloseIcon aria-hidden className="size-4.5" />
                </button>
              </li>
            ))}
          </ul>
          <PositionAddDialog existingNames={positionNames} onAdd={handleAdd}>
            <Button variant="tertiary" size="s">
              <PlusIcon aria-hidden className="text-neutral" />
              포지션 추가
            </Button>
          </PositionAddDialog>
        </div>
      )}
    </section>
  )
}

type PositionAddDialogProps = {
  existingNames: string[]
  onAdd: (name: string) => void
  children: ReactNode
}

function PositionAddDialog({ existingNames, onAdd, children }: PositionAddDialogProps) {
  const [isOpen, setIsOpen] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    formState: { isValid, errors },
  } = useForm<PositionNameValues>({
    resolver: zodResolver(createPositionNameSchema(existingNames)),
    defaultValues: EMPTY_POSITION_NAME,
    mode: 'onChange',
  })

  // 이동 시 숨겨 보관되는 페이지(cacheComponents)로 돌아왔을 때 열린 채 남는 것 방지
  useLayoutEffect(() => {
    return () => {
      setIsOpen(false)
      reset(EMPTY_POSITION_NAME)
    }
  }, [reset])

  function handleOpenChange(nextOpen: boolean) {
    setIsOpen(nextOpen)
    if (!nextOpen) {
      reset(EMPTY_POSITION_NAME)
    }
  }

  function handleAdd({ name }: PositionNameValues) {
    onAdd(name)
    handleOpenChange(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader title="추가할 포지션을 입력해 주세요" />
        <form onSubmit={handleSubmit(handleAdd)} className="flex w-full flex-col gap-gap-xl">
          <TextField
            aria-label="포지션"
            placeholder="포지션을 입력해 주세요"
            maxLength={POSITION_NAME_MAX_LENGTH}
            aria-invalid={errors.name !== undefined}
            helper={errors.name?.message}
            {...register('name')}
          />
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="secondary">취소</Button>
            </DialogClose>
            <Button type="submit" disabled={!isValid}>
              추가하기
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export { PositionFields }
