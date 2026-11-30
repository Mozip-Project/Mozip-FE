import { OrganizationLogo } from './organizationLogo'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'

const meta = {
  title: 'UI/OrganizationLogo',
  component: OrganizationLogo,
  parameters: { layout: 'padded', controls: { disable: true } },
} satisfies Meta<typeof OrganizationLogo>

export default meta
type Story = StoryObj<typeof meta>

const LOGO_URL = '/mocks/organizationLogo.png'

export const States: Story = {
  args: { name: '모집', size: 46 },
  render: () => (
    <div className="flex flex-col gap-gap-l">
      {([24, 46] as const).map((size) => (
        <div key={size} className="flex items-center gap-gap-xl">
          <OrganizationLogo name="모집" logoUrl={LOGO_URL} size={size} />
          <OrganizationLogo name="모집" logoUrl={null} size={size} />
          <OrganizationLogo name="모집" logoUrl="/mocks/missing-logo.png" size={size} />
        </div>
      ))}
    </div>
  ),
}
