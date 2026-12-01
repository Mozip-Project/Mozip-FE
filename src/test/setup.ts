import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, beforeEach } from 'vitest'
import { server } from '@/mocks/server'
import { meHandler } from './meHandler'

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' })
})

// 테스트에서 server.use로 다시 등록하면 그 응답이 우선
beforeEach(() => {
  server.use(meHandler)
})

afterEach(() => {
  cleanup()
  server.resetHandlers()
})

afterAll(() => {
  server.close()
})
