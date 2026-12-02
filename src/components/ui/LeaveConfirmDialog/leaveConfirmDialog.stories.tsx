import Link from 'next/link'
import { LeaveConfirmDialog } from './leaveConfirmDialog'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'

const meta = {
  title: 'UI/LeaveConfirmDialog',
  component: LeaveConfirmDialog,
  parameters: { nextjs: { appDirectory: true }, controls: { disable: true } },
  args: { shouldConfirm: true },
  // 앱 안 링크를 누르면 확인 창이 뜸
  decorators: [
    (Story) => (
      <div className="flex flex-col gap-gap-m p-6">
        <Link href="/manage/postings" className="text-label1 font-semibold text-brand underline">
          다른 화면으로 이동
        </Link>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof LeaveConfirmDialog>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const CustomCopy: Story = {
  args: {
    title: '저장하지 않은 변경사항이 있어요',
    description: '지금 나가면 변경한 내용이 사라져요',
    stayLabel: '계속 수정하기',
  },
}
