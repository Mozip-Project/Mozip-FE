import { LoadingState } from './loadingState'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'

const meta = {
  title: 'UI/LoadingState',
  component: LoadingState,
  parameters: { layout: 'padded', controls: { disable: true } },
} satisfies Meta<typeof LoadingState>

export default meta
type Story = StoryObj<typeof meta>

export const Page: Story = {}

export const Compact: Story = {
  args: { size: 'compact' },
}
