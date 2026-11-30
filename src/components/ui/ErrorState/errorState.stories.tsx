import { ErrorState } from './errorState'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'

const meta = {
  title: 'UI/ErrorState',
  component: ErrorState,
  parameters: { layout: 'padded', controls: { disable: true } },
} satisfies Meta<typeof ErrorState>

export default meta
// 필수 props를 render 안에서 직접 넘겨 args 타입 연결 제외
type Story = StoryObj

export const NotFound: Story = {
  render: () => <ErrorState kind="notFound" homeHref="/" />,
}

export const Temporary: Story = {
  render: () => <ErrorState kind="temporary" homeHref="/" />,
}

export const CompactRetry: Story = {
  render: () => <ErrorState kind="temporary" size="compact" onRetry={() => undefined} />,
}
