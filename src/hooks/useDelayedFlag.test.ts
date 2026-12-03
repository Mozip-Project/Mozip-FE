import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useDelayedFlag } from './useDelayedFlag'

const DELAY_MS = 300

function renderDelayedFlag(initialFlag: boolean) {
  return renderHook(({ flag }) => useDelayedFlag(flag, DELAY_MS), {
    initialProps: { flag: initialFlag },
  })
}

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

describe('useDelayedFlag', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('지연 시간이 지나기 전에는 false, 지나면 true', () => {
    const { result } = renderDelayedFlag(true)

    advance(DELAY_MS - 1)
    expect(result.current).toBe(false)

    advance(1)
    expect(result.current).toBe(true)
  })

  it('지연 시간 안에 flag가 꺼지면 true가 되지 않음', () => {
    const { result, rerender } = renderDelayedFlag(true)

    advance(DELAY_MS - 1)
    rerender({ flag: false })
    advance(DELAY_MS)

    expect(result.current).toBe(false)
  })

  it('flag가 꺼지면 바로 false, 다시 켜지면 처음부터 다시 기다림', () => {
    const { result, rerender } = renderDelayedFlag(true)
    advance(DELAY_MS)

    rerender({ flag: false })
    expect(result.current).toBe(false)

    rerender({ flag: true })
    advance(DELAY_MS - 1)
    expect(result.current).toBe(false)

    advance(1)
    expect(result.current).toBe(true)
  })
})
