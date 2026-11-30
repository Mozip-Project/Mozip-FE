'use client'

import { createContext, use, useRef, useState, type ReactNode } from 'react'
import AlertCircleIcon from '@/assets/icons/alertCircle.svg'
import CheckIcon from '@/assets/icons/check.svg'
import InfoIcon from '@/assets/icons/info.svg'
import {
  Toast,
  ToastProvider as RadixToastProvider,
  ToastViewport,
} from '@/components/ui/Toast/toast'

const TOAST_ICON = {
  check: <CheckIcon aria-hidden className="shrink-0 text-brand" />,
  alert: <AlertCircleIcon aria-hidden className="shrink-0 text-brand" />,
  // 요청 실패 안내용, 입력 확인·준비 중 같은 안내는 alert
  error: <AlertCircleIcon aria-hidden className="shrink-0 text-critical" />,
  info: <InfoIcon aria-hidden className="shrink-0 text-brand" />,
} satisfies Record<string, ReactNode>

type ToastMessage = {
  title: string
  description?: string
  // 기본은 완료 안내용 체크
  icon?: keyof typeof TOAST_ICON
}

type ToastItem = ToastMessage & {
  id: number
  isOpen: boolean
}

// Figma 공용 오류 토스트, 화면별 문구가 없는 실패에 사용
const ERROR_TOAST = {
  notFound: {
    title: '정보를 불러올 수 없습니다',
    description: '잠시 후 다시 시도해 주세요',
    icon: 'error',
  },
  temporary: {
    title: '일시적인 오류가 발생했습니다',
    description: '잠시 후 다시 시도해 주세요',
    icon: 'error',
  },
} satisfies Record<'notFound' | 'temporary', ToastMessage>

// 화면이 아직 없는 메뉴·버튼 공통 안내
const COMING_SOON_TOAST = { title: '준비 중인 기능이에요', icon: 'alert' } satisfies ToastMessage

const ShowToastContext = createContext<((message: ToastMessage) => void) | null>(null)

function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const nextIdRef = useRef(0)

  // 한 번에 하나만 표시, 열려 있던 토스트는 닫힘 애니메이션 후 교체
  function showToast(message: ToastMessage) {
    const id = nextIdRef.current++
    setToasts((previous) => [
      ...previous.filter((toast) => toast.isOpen).map((toast) => ({ ...toast, isOpen: false })),
      { ...message, id, isOpen: true },
    ])
  }

  function closeToast(id: number) {
    setToasts((previous) =>
      previous.map((toast) => (toast.id === id ? { ...toast, isOpen: false } : toast)),
    )
  }

  return (
    <ShowToastContext value={showToast}>
      <RadixToastProvider>
        {children}
        {toasts.map(({ id, title, description, icon = 'check', isOpen }) => (
          <Toast
            key={id}
            open={isOpen}
            onOpenChange={(open) => {
              if (!open) {
                closeToast(id)
              }
            }}
            title={title}
            description={description}
            icon={TOAST_ICON[icon]}
          />
        ))}
        <ToastViewport />
      </RadixToastProvider>
    </ShowToastContext>
  )
}

function useToast() {
  const showToast = use(ShowToastContext)

  if (!showToast) {
    throw new Error('useToast는 ToastProvider 안에서만 사용 가능')
  }

  return { showToast }
}

export { COMING_SOON_TOAST, ERROR_TOAST, ToastProvider, useToast }
export type { ToastMessage }
