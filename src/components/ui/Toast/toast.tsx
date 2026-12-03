'use client'

import { Toast as ToastPrimitive } from 'radix-ui'
import CheckIcon from '@/assets/icons/check.svg'
import { cn } from '@/lib/utils'
import type { ComponentProps, ReactNode } from 'react'

// Figma 사양: 3초 뒤 자동 닫힘
const TOAST_DURATION_MS = 3000

function ToastProvider({
  duration = TOAST_DURATION_MS,
  label = '알림',
  ...props
}: ComponentProps<typeof ToastPrimitive.Provider>) {
  return <ToastPrimitive.Provider duration={duration} label={label} {...props} />
}

function ToastViewport({
  className,
  // {hotkey}는 Radix가 단축키로 치환
  label = '알림 ({hotkey})',
  ...props
}: ComponentProps<typeof ToastPrimitive.Viewport>) {
  return (
    <ToastPrimitive.Viewport
      data-slot="toast-viewport"
      label={label}
      className={cn(
        'pointer-events-none fixed inset-x-0 bottom-5 z-50 flex flex-col items-center gap-gap-s px-page-padding outline-none',
        'max-tablet:has-bottom-cta:bottom-[calc(92px+env(safe-area-inset-bottom))]',
        className,
      )}
      {...props}
    />
  )
}

type ToastProps = Omit<ComponentProps<typeof ToastPrimitive.Root>, 'title'> & {
  title: string
  description?: string
  icon?: ReactNode
}

function Toast({
  title,
  description,
  icon = <CheckIcon aria-hidden className="shrink-0 text-brand" />,
  className,
  type = 'background',
  ...props
}: ToastProps) {
  return (
    <ToastPrimitive.Root
      data-slot="toast"
      // 결과 안내는 polite로 읽기
      type={type}
      className={cn(
        'pointer-events-auto flex max-w-full items-center gap-gap-s rounded-m bg-neutral-solid px-padding-m py-padding-s shadow-floating',
        'duration-200 data-[state=open]:animate-in data-[state=open]:ease-out data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-bottom-2',
        'data-[state=closed]:animate-out data-[state=closed]:ease-in data-[state=closed]:fade-out-0',
        // 새 토스트로 교체될 때 위로 밀리지 않고 제자리에서 사라지도록 흐름에서 제외
        'data-[state=closed]:absolute data-[state=closed]:bottom-0 data-[state=closed]:left-1/2 data-[state=closed]:-translate-x-1/2',
        // 등장·퇴장 클래스보다 우선하도록 data-[state] 결합
        'motion-reduce:data-[state]:animate-none',
        className,
      )}
      {...props}
    >
      {icon}
      <ToastPrimitive.Title className="shrink-0 text-label1 font-semibold whitespace-nowrap text-on-neutral-solid">
        {title}
      </ToastPrimitive.Title>
      {description && (
        <ToastPrimitive.Description className="min-w-0 text-label2 text-neutral-faint">
          {description}
        </ToastPrimitive.Description>
      )}
    </ToastPrimitive.Root>
  )
}

export { Toast, ToastProvider, ToastViewport }
