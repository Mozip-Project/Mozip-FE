import Link from 'next/link'
import { Button } from '@/components/ui/Button/button'
import { SIGNUP_PATH } from '@/features/auth/routes'
import { AccountHelpButtons } from './accountHelpButtons'
import { LoginForm } from './loginForm'

function LoginContent() {
  return (
    <section className="mx-auto flex w-full max-w-form flex-col gap-gap-xl">
      <h1 className="text-title3 font-bold text-neutral">로그인</h1>
      <LoginForm />
      <AccountHelpButtons />
      <hr className="border-neutral-subtle" />
      <div className="flex items-center justify-center gap-gap-xs">
        <p className="text-label1 text-neutral-muted">아직 회원이 아니신가요?</p>
        <Button asChild variant="tertiary" size="s">
          <Link href={SIGNUP_PATH}>회원가입하기</Link>
        </Button>
      </div>
    </section>
  )
}

export { LoginContent }
