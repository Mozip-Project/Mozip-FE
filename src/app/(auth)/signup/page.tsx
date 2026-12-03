import { SignupForm } from '@/features/auth/components/signup/signupForm'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: '회원가입' }

export default function SignupPage() {
  return (
    <main className="mx-auto w-full max-w-form">
      <SignupForm />
    </main>
  )
}
