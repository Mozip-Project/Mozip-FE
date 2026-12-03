'use server'

import { cookies } from 'next/headers'
import { CURRENT_ORGANIZATION_COOKIE } from './currentOrganizationCookie'

// 로그아웃·탈퇴 뒤 같은 브라우저의 다음 계정에 이전 단체 선택이 남지 않게 삭제
async function clearCurrentOrganization() {
  const cookieStore = await cookies()
  cookieStore.delete(CURRENT_ORGANIZATION_COOKIE)
}

export { clearCurrentOrganization }
