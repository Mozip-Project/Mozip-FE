import { ScrollToTopButton } from './scrollToTopButton'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'

const meta = {
  title: 'UI/ScrollToTopButton',
  component: ScrollToTopButton,
  parameters: { layout: 'fullscreen', controls: { disable: true } },
} satisfies Meta<typeof ScrollToTopButton>

export default meta
type Story = StoryObj<typeof meta>

// 한 화면보다 더 내리면 오른쪽 아래에 나타남
export const Default: Story = {
  render: () => (
    <div className="h-[300vh] p-padding-l text-body1 text-neutral">
      아래로 스크롤해 보세요
      <ScrollToTopButton className="fixed right-5 bottom-12" />
    </div>
  ),
}
