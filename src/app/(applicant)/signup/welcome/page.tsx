import { SignupWelcome } from '@/features/auth/components/welcome/signupWelcome'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: '회원가입 완료' }

// 로그인 상태로 지원자 GNB와 함께 보이도록 지원자 영역에 둠
export default function SignupWelcomePage() {
  return (
    <main>
      <SignupWelcome />
    </main>
  )
}
