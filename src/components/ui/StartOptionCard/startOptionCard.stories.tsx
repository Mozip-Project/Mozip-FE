import stickerApplicant from '@/assets/images/stickerApplicant.svg'
import stickerOrganizer from '@/assets/images/stickerOrganizer.svg'
import { StartOptionCardButton, StartOptionCardLink } from './startOptionCard'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'

const meta = {
  title: 'UI/StartOptionCard',
  component: StartOptionCardLink,
  parameters: { layout: 'padded', controls: { disable: true } },
} satisfies Meta<typeof StartOptionCardLink>

export default meta
// 필수 props를 render 안에서 직접 넘겨 args 타입 연결 제외
type Story = StoryObj

export const Default: Story = {
  render: () => (
    <div className="flex w-130 gap-gap-m">
      <StartOptionCardLink
        href="/"
        title="지원자로 시작"
        description="공고 탐색 · 지원 · 결과 확인"
        sticker={stickerApplicant}
        isDisabled={false}
        isPending={false}
        onNavigate={() => {}}
      />
      <StartOptionCardButton
        title="운영진으로 시작"
        description="단체 등록 · 모집 · 지원자 관리"
        sticker={stickerOrganizer}
        isDisabled={false}
        onClick={() => {}}
      />
    </div>
  ),
}

export const Pending: Story = {
  render: () => (
    <div className="flex w-130 gap-gap-m">
      <StartOptionCardLink
        href="/"
        title="지원자로 시작"
        description="공고 탐색 · 지원 · 결과 확인"
        sticker={stickerApplicant}
        isDisabled
        isPending
        onNavigate={() => {}}
      />
      <StartOptionCardButton
        title="운영진으로 시작"
        description="단체 등록 · 모집 · 지원자 관리"
        sticker={stickerOrganizer}
        isDisabled
        onClick={() => {}}
      />
    </div>
  ),
}
