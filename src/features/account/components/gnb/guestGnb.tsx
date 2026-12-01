import Link from 'next/link'
import { Button } from '@/components/ui/Button/button'
import { Gnb } from '@/components/ui/Gnb/gnb'
import { LOGIN_PATH, SIGNUP_PATH } from '@/features/auth/routes'

function GuestGnb() {
  return (
    <Gnb
      actions={
        <>
          <Button asChild variant="tertiary" size="m">
            <Link href={LOGIN_PATH}>로그인</Link>
          </Button>
          <Button asChild variant="primary" size="m">
            <Link href={SIGNUP_PATH}>회원가입</Link>
          </Button>
        </>
      }
    />
  )
}

export { GuestGnb }
