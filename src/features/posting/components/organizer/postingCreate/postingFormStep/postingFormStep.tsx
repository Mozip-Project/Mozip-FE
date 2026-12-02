'use client'

import { useState, type MouseEvent } from 'react'
import { Controller, type Control } from 'react-hook-form'
import InfoIcon from '@/assets/icons/info.svg'
import { Checkbox } from '@/components/ui/Checkbox/checkbox'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/Tabs/tabs'
import { Tooltip } from '@/components/ui/Tooltip/tooltip'
import type { PostingCreateValues } from '@/features/posting/schemas/postingCreateValues'
import { QuestionBuilder } from './questionBuilder'

const PROFILE_TOOLTIP_OFFSET_PX = 3

type PostingFormStepProps = {
  control: Control<PostingCreateValues>
  positionNames: string[]
}

function PostingFormStep({ control, positionNames }: PostingFormStepProps) {
  const [activeSetIndex, setActiveSetIndex] = useState(0)
  const [isProfilePhotoInfoOpen, setIsProfilePhotoInfoOpen] = useState(false)
  const hasPositionTabs = positionNames.length > 0

  // hover 외 클릭·터치로도 안내 노출, Radix 트리거의 클릭 닫힘 방지
  function handleProfilePhotoInfoClick(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault()
    setIsProfilePhotoInfoOpen(true)
  }

  const tabs = hasPositionTabs && (
    <Tabs
      value={String(activeSetIndex)}
      onValueChange={(value) => setActiveSetIndex(Number(value))}
      className="self-stretch"
    >
      <TabsList aria-label="모집 포지션" className="h-full gap-gap-s">
        {positionNames.map((positionName, index) => (
          <TabsTrigger key={`${positionName}-${index}`} value={String(index)}>
            {positionName}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )

  // 탭을 바꾸면 문항 선택·드래그 상태를 새로 시작
  return (
    <QuestionBuilder
      key={activeSetIndex}
      control={control}
      setIndex={activeSetIndex}
      tabs={tabs}
      profilePhotoField={
        <Controller
          name="requiresProfilePhoto"
          control={control}
          render={({ field }) => (
            <div className="flex items-center gap-gap-xxs">
              <Checkbox
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(checked === true)}
              >
                지원자 프로필 사진을 필수로 받기
              </Checkbox>
              <Tooltip
                label="사진이 없는 지원자는 업로드 후 지원할 수 있어요"
                side="bottom"
                sideOffset={PROFILE_TOOLTIP_OFFSET_PX}
                open={isProfilePhotoInfoOpen}
                onOpenChange={setIsProfilePhotoInfoOpen}
              >
                <button
                  type="button"
                  aria-label="프로필 사진 필수 안내"
                  onClick={handleProfilePhotoInfoClick}
                  className="flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-subtle outline-none focus-visible:outline-2 focus-visible:outline-focus-ring focus-visible:outline-solid"
                >
                  <InfoIcon aria-hidden className="size-4" />
                </button>
              </Tooltip>
            </div>
          )}
        />
      }
    />
  )
}

export { PostingFormStep }
