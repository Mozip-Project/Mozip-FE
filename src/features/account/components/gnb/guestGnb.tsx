import Link from 'next/link'
import { Button } from '@/components/ui/Button/button'
import { Gnb } from '@/components/ui/Gnb/gnb'
import { LOGIN_PATH } from '@/features/auth/routes'

function GuestGnb() {
  return (
    <Gnb
      actions={
        <>
          <Button asChild variant="tertiary" size="m">
            <Link href={LOGIN_PATH}>로그인</Link>
          </Button>
          {/* TODO: 회원가입 화면 연결  */}
          <Button asChild variant="primary" size="m">
            <Link href="/">회원가입</Link>
          </Button>
        </>
      }
    />
  )
}

export { GuestGnb }
