'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { useController, type Control } from 'react-hook-form'
import { SelectField } from '@/components/ui/SelectField/selectField'
import type { PostingCreateValues } from '@/features/posting/schemas/postingCreateValues'
import {
  INTERVIEW_APPLICANT_COUNTS,
  INTERVIEW_ROOM_COUNTS,
} from '@/features/posting/schemas/postingInterviewSchema'

const APPLICANT_OPTIONS = INTERVIEW_APPLICANT_COUNTS.map((value) => ({
  value,
  label: `${value}명`,
}))
const ROOM_OPTIONS = INTERVIEW_ROOM_COUNTS.map((value) => ({ value, label: `${value}개` }))

function InterviewConditionSection({ control }: { control: Control<PostingCreateValues> }) {
  const titleId = useId()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const menuSpaceRef = useRef<HTMLDivElement>(null)

  const isPointerPressedRef = useRef(false)

  // 페이지 끝이라 아래 공간이 부족해도 메뉴를 아래로 열도록 여백을 붙이고 스크롤
  useEffect(() => {
    if (!isMenuOpen) {
      return
    }

    function scrollToMenuSpace() {
      isPointerPressedRef.current = false
      menuSpaceRef.current?.scrollIntoView({ block: 'end' })
    }

    // 누른 채 스크롤하면 손을 뗄 때 커서 아래 항목이 선택돼 뗀 뒤에 이동
    if (!isPointerPressedRef.current) {
      scrollToMenuSpace()
      return
    }
    window.addEventListener('pointerup', scrollToMenuSpace, { once: true })
    return () => window.removeEventListener('pointerup', scrollToMenuSpace)
  }, [isMenuOpen])

  const { field: applicantField } = useController({ control, name: 'interviewApplicantCount' })
  const { field: roomField } = useController({ control, name: 'interviewRoomCount' })

  return (
    <section
      aria-labelledby={titleId}
      onPointerDown={() => {
        isPointerPressedRef.current = true
      }}
      className="flex flex-col gap-gap-xl"
    >
      <h2 id={titleId} className="text-heading2 font-semibold text-neutral">
        면접 조건
      </h2>
      <div className="flex gap-gap-xl">
        <SelectField
          className="min-w-0 flex-1"
          label="면접당 최대 지원자 수"
          required
          options={APPLICANT_OPTIONS}
          value={applicantField.value}
          onValueChange={applicantField.onChange}
          placeholder="1명 (그룹 면접이면 2~5명)"
          menuSide="bottom"
          onOpenChange={setIsMenuOpen}
        />
        <SelectField
          className="min-w-0 flex-1"
          label="같은 시간 면접실 수"
          required
          options={ROOM_OPTIONS}
          value={roomField.value}
          onValueChange={roomField.onChange}
          placeholder="2개"
          menuSide="bottom"
          onOpenChange={setIsMenuOpen}
        />
      </div>
      {isMenuOpen && <div ref={menuSpaceRef} aria-hidden className="-mt-gap-xl h-60" />}
    </section>
  )
}

export { InterviewConditionSection }
