import '../src/app/globals.css'
import type { Preview } from '@storybook/nextjs-vite'

const preview: Preview = {
  parameters: {
    layout: 'centered',
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
  // 스토리는 root layout을 거치지 않아 html의 글꼴 class를 직접 적용
  decorators: [
    (Story) => (
      <div className="font-sans antialiased">
        <Story />
      </div>
    ),
  ],
}

export default preview
