import { useEffect, useState } from 'react'

// flag가 delayMs 넘게 이어질 때만 true, 짧은 대기에서 스켈레톤·스피너 깜빡임 방지
function useDelayedFlag(flag: boolean, delayMs: number) {
  const [isDelayPassed, setIsDelayPassed] = useState(false)

  if (!flag && isDelayPassed) {
    setIsDelayPassed(false)
  }

  useEffect(() => {
    if (!flag) {
      return
    }

    const timer = setTimeout(() => setIsDelayPassed(true), delayMs)
    return () => clearTimeout(timer)
  }, [flag, delayMs])

  return flag && isDelayPassed
}

export { useDelayedFlag }
