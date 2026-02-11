import type { Meta, StoryObj } from '@storybook/react-vite'
import { ChannelSidebar } from './ChannelSidebar'
import type { ChannelCategory } from './ChannelSidebar'

const meta: Meta<typeof ChannelSidebar> = {
  title: 'Organisms/ChannelSidebar',
  component: ChannelSidebar,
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
type Story = StoryObj<typeof ChannelSidebar>

const mockCategories: ChannelCategory[] = [
  {
    id: 'general',
    name: 'General',
    channels: [
      { id: 'announcements', name: 'announcements', type: 'locked' },
      { id: 'general', name: 'general', type: 'text', unread: true },
      { id: 'introductions', name: 'introductions', type: 'text' },
    ],
  },
  {
    id: 'ops',
    name: 'Operations',
    channels: [
      { id: 'mission', name: 'mission-control', type: 'text', hasAlert: true },
      { id: 'alerts', name: 'alerts-log', type: 'text', unread: true },
      { id: 'deployments', name: 'deployments', type: 'text' },
    ],
  },
  {
    id: 'voice',
    name: 'Voice Channels',
    channels: [
      { id: 'general-voice', name: 'General Comms', type: 'voice' },
      {
        id: 'war-room',
        name: 'War Room',
        type: 'voice',
        activeUsers: [
          { id: 'u1', name: 'Cmdr. Shepard', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=shepard' },
          { id: 'u2', name: 'Friday', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=friday' },
        ],
      },
    ],
  },
]

export const Default: Story = {
  args: {
    title: 'NOVA COMMAND',
    tag: 'Alpha-7',
    categories: mockCategories,
    activeChannelId: 'mission',
    voiceConnected: true,
    voiceLatency: '12ms',
    voiceRegion: 'US-East',
  },
}

export const NotConnected: Story = {
  args: {
    title: 'NOVA COMMAND',
    tag: 'Beta-2',
    categories: mockCategories,
    activeChannelId: 'general',
    voiceConnected: false,
  },
}
