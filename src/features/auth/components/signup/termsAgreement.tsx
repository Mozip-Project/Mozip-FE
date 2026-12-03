'use client'

import { useId, useState } from 'react'
import { useController, type Control } from 'react-hook-form'
import ChevronDownIcon from '@/assets/icons/chevronDown.svg'
import { Checkbox } from '@/components/ui/Checkbox/checkbox'
import type { SignupValues, TermsAgreementName } from '@/features/auth/types'
import { cn } from '@/lib/utils'

type Term = {
  name: TermsAgreementName
  label: string
  title: string
  href: string
}

const TERMS = [
  {
    name: 'isServiceTermsAgreed',
    label: '[필수] 서비스 이용약관',
    title: '서비스 이용약관',
    href: 'https://crystalline-sidecar-769.notion.site/42a3d7aad26d81178093ec72033deaf6',
  },
  {
    name: 'isPrivacyTermsAgreed',
    label: '[필수] 개인정보 수집 · 이용',
    title: '개인정보 수집 · 이용',
    href: 'https://crystalline-sidecar-769.notion.site/42a3d7aad26d818fbaece0598713ecac',
  },
  {
    name: 'isMarketingAgreed',
    label: '[선택] 마케팅 정보 수신 (이벤트 · 혜택 안내)',
    title: '마케팅 정보 수신',
    href: 'https://crystalline-sidecar-769.notion.site/42a3d7aad26d81458bfee30637479cca',
  },
] as const satisfies readonly Term[]

type TermsAgreementProps = {
  control: Control<SignupValues>
}

function TermsAgreement({ control }: TermsAgreementProps) {
  const [isOpen, setIsOpen] = useState(true)
  const termsId = useId()
  const { field: serviceField } = useController({ control, name: 'isServiceTermsAgreed' })
  const { field: privacyField } = useController({ control, name: 'isPrivacyTermsAgreed' })
  const { field: marketingField } = useController({ control, name: 'isMarketingAgreed' })
  const fields = {
    isServiceTermsAgreed: serviceField,
    isPrivacyTermsAgreed: privacyField,
    isMarketingAgreed: marketingField,
  } satisfies Record<TermsAgreementName, { value: boolean; onChange: (checked: boolean) => void }>

  const isAllAgreed = TERMS.every(({ name }) => fields[name].value)

  function handleAllAgreedChange(checked: boolean) {
    TERMS.forEach(({ name }) => fields[name].onChange(checked))
  }

  return (
    <div className="flex flex-col gap-gap-m rounded-l bg-neutral-weak p-padding-m">
      <div className="flex items-center justify-between">
        <Checkbox
          checked={isAllAgreed}
          onCheckedChange={(checked) => handleAllAgreedChange(checked === true)}
        >
          약관 전체 동의
        </Checkbox>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={termsId}
          aria-label={isOpen ? '약관 목록 접기' : '약관 목록 펼치기'}
          onClick={() => setIsOpen((previous) => !previous)}
          className="relative flex cursor-pointer rounded-xs text-neutral-subtle outline-none after:absolute after:-inset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring focus-visible:outline-solid"
        >
          <ChevronDownIcon
            aria-hidden
            className={cn(
              'size-5 transition-transform motion-reduce:transition-none',
              isOpen && 'rotate-180',
            )}
          />
        </button>
      </div>
      <div id={termsId} hidden={!isOpen} className="flex flex-col gap-gap-m">
        <hr className="border-neutral-subtle" />
        <ul className="flex flex-col gap-gap-m">
          {TERMS.map(({ name, label, title, href }) => (
            <li key={name} className="flex items-center justify-between gap-gap-s">
              <Checkbox
                checked={fields[name].value}
                onCheckedChange={(checked) => fields[name].onChange(checked === true)}
              >
                {label}
              </Checkbox>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${title} 보기(새 탭)`}
                className="shrink-0 cursor-pointer rounded-xs text-label2 font-medium text-neutral-subtle underline outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring focus-visible:outline-solid"
              >
                보기
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export { TermsAgreement }
