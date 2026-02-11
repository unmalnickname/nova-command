import type { Meta, StoryObj } from '@storybook/react-vite'
import { ServerRail } from './ServerRail'
import type { Server } from './ServerRail'

const meta: Meta<typeof ServerRail> = {
  title: 'Organisms/ServerRail',
  component: ServerRail,
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [
    (Story) => (
      <div style={{ height: '700px', display: 'flex' }}>
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof ServerRail>

const mockServers: Server[] = [
  { id: '1', name: 'Alpha-7', isActive: true },
  { id: '2', name: 'Beta-2' },
  { id: '3', name: 'Gamma-7' },
  { id: '4', name: 'Delta-1' },
]

export const Default: Story = {
  args: {
    servers: mockServers,
    activeServerId: '1',
  },
}

export const ManyServers: Story = {
  args: {
    servers: [
      ...mockServers,
      { id: '5', name: 'Epsilon' },
      { id: '6', name: 'Zeta-9' },
      { id: '7', name: 'Theta' },
    ],
    activeServerId: '3',
  },
}

export const SingleServer: Story = {
  args: {
    servers: [{ id: '1', name: 'Main', isActive: true }],
    activeServerId: '1',
  },
}
