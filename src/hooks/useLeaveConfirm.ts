'use client'

import { useEffect, useRef, useState } from 'react'

// 새 탭·다운로드·외부 주소·같은 화면 안 이동은 가로채지 않음
function getLeavingHref(event: MouseEvent) {
  const isPlainClick =
    event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
  const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null

  if (event.defaultPrevented || !isPlainClick || !(anchor instanceof HTMLAnchorElement)) {
    return null
  }
  if ((anchor.target && anchor.target !== '_self') || anchor.hasAttribute('download')) {
    return null
  }

  const url = new URL(anchor.href)
  const isSamePage =
    url.pathname === window.location.pathname && url.search === window.location.search

  if (url.origin !== window.location.origin || isSamePage) {
    return null
  }
  return `${url.pathname}${url.search}${url.hash}`
}

type LeaveConfirmOptions = {
  // 브라우저 뒤로가기도 확인, 같은 주소 기록을 하나 더 쌓아 두고 눌리면 그 기록만 빠지게 함
  shouldConfirmBack?: boolean
}

// 확인용으로 쌓은 기록과 실제로 떠날 이전 화면, 두 칸
const BACK_LEAVE_STEPS = -2
const GUARD_STATE_KEY = '__leaveConfirmGuard'

function isGuardEntry(state: unknown) {
  return typeof state === 'object' && state !== null && Reflect.get(state, GUARD_STATE_KEY) === true
}

// 확인이 꺼졌다 다시 켜져도 기록이 하나만 남도록 이미 쌓아 둔 기록 위면 다시 쌓지 않음
function pushGuardEntry() {
  const state: unknown = window.history.state
  if (isGuardEntry(state)) {
    return
  }
  const baseState = typeof state === 'object' && state !== null ? state : {}
  window.history.pushState({ ...baseState, [GUARD_STATE_KEY]: true }, '', window.location.href)
}

// 앱 안 링크는 확인 창을 띄울 주소로 보관, 탭 닫기·새로고침은 브라우저 기본 확인 창 사용
function useLeaveConfirm(
  shouldConfirm: boolean,
  { shouldConfirmBack = false }: LeaveConfirmOptions = {},
) {
  const [pendingHref, setPendingHref] = useState<string | null>(null)
  const [isBackPending, setIsBackPending] = useState(false)
  // 나가기로 한 뒤의 뒤로가기는 다시 막지 않음
  const isLeavingRef = useRef(false)

  useEffect(() => {
    if (!shouldConfirm) {
      return
    }

    // next/link의 이동보다 먼저 막도록 document 캡처 단계에서 처리
    function handleClick(event: MouseEvent) {
      const href = getLeavingHref(event)

      if (!href) {
        return
      }
      event.preventDefault()
      event.stopPropagation()
      setPendingHref(href)
    }

    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault()
    }

    document.addEventListener('click', handleClick, true)
    window.addEventListener('beforeunload', handleBeforeUnload)

    return () => {
      document.removeEventListener('click', handleClick, true)
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [shouldConfirm])

  useEffect(() => {
    if (!shouldConfirm || !shouldConfirmBack) {
      return
    }

    pushGuardEntry()

    // 뒤로가기로 쌓아 둔 기록이 빠지면 다시 쌓고 확인 창을 띄움
    function handlePopState() {
      if (isLeavingRef.current) {
        return
      }
      pushGuardEntry()
      setIsBackPending(true)
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [shouldConfirm, shouldConfirmBack])

  function cancelLeave() {
    setPendingHref(null)
    setIsBackPending(false)
  }

  // 뒤로가기로 연 확인 창에서 나가기를 고르면 이전 화면으로
  function leaveByBack() {
    isLeavingRef.current = true
    setIsBackPending(false)
    window.history.go(BACK_LEAVE_STEPS)
  }

  return { pendingHref, isBackPending, cancelLeave, leaveByBack }
}

export { useLeaveConfirm }
