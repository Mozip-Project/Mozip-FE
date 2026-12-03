import { LoginContent } from '@/features/auth/components/login/loginContent'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: '로그인' }

export default function LoginPage() {
  return (
    <main>
      <LoginContent />
    </main>
  )
}
