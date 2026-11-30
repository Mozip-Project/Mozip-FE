import { useRef } from 'react'
import { useScrollThumb } from '@/hooks/useScrollThumb'
import { ScrollBar } from './scrollBar'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'

const meta = {
  title: 'UI/ScrollBar',
  component: ScrollBar,
  parameters: { layout: 'padded', controls: { disable: true } },
} satisfies Meta<typeof ScrollBar>

export default meta
type Story = StoryObj<typeof meta>

const ITEM_KEYS = Array.from({ length: 20 }, (_, index) => `item-${index + 1}`)

function ScrollBarExample() {
  const scrollRef = useRef<HTMLDivElement>(null)
  const thumb = useScrollThumb(scrollRef, ITEM_KEYS.length)

  return (
    <div className="flex w-120 flex-col gap-gap-m">
      <div
        ref={scrollRef}
        className="flex [scrollbar-width:none] gap-gap-s overflow-x-auto [&::-webkit-scrollbar]:hidden"
      >
        {ITEM_KEYS.map((key) => (
          <span
            key={key}
            className="flex h-12 w-20 shrink-0 items-center justify-center rounded-m bg-neutral-weak text-label1"
          >
            {key}
          </span>
        ))}
      </div>
      {thumb.hasOverflow && <ScrollBar scrollRef={scrollRef} thumb={thumb} />}
    </div>
  )
}

export const Default: Story = {
  args: {
    scrollRef: { current: null },
    thumb: { hasOverflow: false, isAtStart: true, isAtEnd: true, sizeRatio: 1, offsetRatio: 0 },
  },
  render: () => <ScrollBarExample />,
}
