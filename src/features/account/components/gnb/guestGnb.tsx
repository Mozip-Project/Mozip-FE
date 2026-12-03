import Link from 'next/link'
import { Button } from '@/components/ui/Button/button'
import { Gnb } from '@/components/ui/Gnb/gnb'
import { LOGIN_PATH, SIGNUP_PATH } from '@/features/auth/routes'

// 홈 첫 로딩에 로그인·회원가입 폼 코드까지 미리 받지 않도록 prefetch 끔
function GuestGnb() {
  return (
    <Gnb
      actions={
        <>
          <Button asChild variant="tertiary" size="m">
            <Link href={LOGIN_PATH} prefetch={false}>
              로그인
            </Link>
          </Button>
          <Button asChild variant="primary" size="m">
            <Link href={SIGNUP_PATH} prefetch={false}>
              회원가입
            </Link>
          </Button>
        </>
      }
    />
  )
}

export { GuestGnb }
