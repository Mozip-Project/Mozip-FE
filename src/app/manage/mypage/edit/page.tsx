import { AccountEditContent } from '@/features/account/components/accountEdit/accountEditContent'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: '정보 수정' }

export default function AccountEditPage() {
  return <AccountEditContent mode="organizer" />
}
