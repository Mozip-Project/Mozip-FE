'use client'

import { Button } from '@/components/ui/Button/button'
import { COMING_SOON_TOAST, useToast } from '@/providers/toastProvider'
import type { ComponentProps } from 'react'

type ComingSoonButtonProps = Pick<
  ComponentProps<typeof Button>,
  'variant' | 'size' | 'className' | 'aria-label' | 'children'
>

// 서버에 아직 연결하지 않은 기능의 버튼, 누르면 준비 중 안내
function ComingSoonButton(props: ComingSoonButtonProps) {
  const { showToast } = useToast()

  return <Button {...props} onClick={() => showToast(COMING_SOON_TOAST)} />
}

export { ComingSoonButton }
