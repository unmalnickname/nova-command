import type { Meta, StoryObj } from '@storybook/react-vite'
import { ChatChannel } from './ChatChannel'

const meta: Meta<typeof ChatChannel> = {
  title: 'Organisms/ChatChannel',
  component: ChatChannel,
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [
    (Story) => (
      <div style={{ height: '600px', display: 'flex' }}>
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof ChatChannel>

export const Default: Story = {
  args: {
    channelName: 'mission-control',
    channelDescription: 'Primary command interface for fleet operations',
    memberCount: 12,
    pinnedCount: 3,
  },
}

export const DevChannel: Story = {
  args: {
    channelName: 'dev-tasks',
    channelDescription: 'Development task discussions and code reviews',
    memberCount: 8,
    pinnedCount: 5,
  },
}

export const VoiceChannel: Story = {
  args: {
    channelName: 'war-room',
    channelDescription: 'Critical operations voice channel',
    memberCount: 4,
    pinnedCount: 1,
  },
}
