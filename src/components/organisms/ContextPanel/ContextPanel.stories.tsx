import type { Meta, StoryObj } from '@storybook/react-vite'
import { ContextPanel } from './ContextPanel'
import type { ChannelMember, PinnedMessage, LinkedTask } from './ContextPanel'

const meta: Meta<typeof ContextPanel> = {
  title: 'Organisms/ContextPanel',
  component: ContextPanel,
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [
    (Story) => (
      <div style={{ height: '700px', display: 'flex', justifyContent: 'flex-end', background: '#0f0f0f' }}>
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof ContextPanel>

const mockMembers: ChannelMember[] = [
  { id: 'u1', name: 'Cmdr. Shepard', role: 'Admin', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=shepard', status: 'online' },
  { id: 'friday', name: 'Friday', role: 'Developer', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=friday', status: 'online', isAgent: true },
  { id: 'nova', name: 'Nova', role: 'Lead Agent', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=nova', status: 'online', isAgent: true },
  { id: 'jarvis', name: 'Jarvis', role: 'Operations', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=jarvis', status: 'idle', isAgent: true },
  { id: 'shuri', name: 'Shuri', role: 'Product', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=shuri', status: 'offline', isAgent: true },
  { id: 'loki', name: 'Loki', role: 'Content', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=loki', status: 'offline', isAgent: true },
]

const mockPinnedMessages: PinnedMessage[] = [
  { id: 'p1', author: 'Cmdr. Shepard', content: 'Remember: All deployments must go through the war-room voice channel for approval.', timestamp: 'Feb 5', pinned_by: 'Nova' },
  { id: 'p2', author: 'Friday', content: 'New API rate limits: 1000 req/min for standard agents, 5000 for premium.', timestamp: 'Feb 3', pinned_by: 'Cmdr. Shepard' },
  { id: 'p3', author: 'Nova', content: 'Team standup moved to 10 AM daily starting next week.', timestamp: 'Feb 1', pinned_by: 'System' },
]

const mockLinkedTasks: LinkedTask[] = [
  { id: 't1', title: 'Optimize data processing pipeline', status: 'in_progress', assignee: 'Friday', priority: 'high' },
  { id: 't2', title: 'Update agent monitoring dashboard', status: 'backlog', priority: 'medium' },
  { id: 't3', title: 'Fix authentication flow for voice rooms', status: 'done' },
  { id: 't4', title: 'Add real-time notifications', status: 'in_progress', priority: 'medium' },
]

export const Default: Story = {
  args: {
    isOpen: true,
    channelName: 'mission-control',
    members: mockMembers,
    pinnedMessages: mockPinnedMessages,
    linkedTasks: mockLinkedTasks,
    onClose: () => console.log('Close panel'),
  },
}

export const MembersOnly: Story = {
  args: {
    isOpen: true,
    channelName: 'dev-tasks',
    members: mockMembers,
    pinnedMessages: [],
    linkedTasks: [],
    onClose: () => console.log('Close panel'),
  },
}

export const EmptyChannel: Story = {
  args: {
    isOpen: true,
    channelName: 'new-channel',
    members: [],
    pinnedMessages: [],
    linkedTasks: [],
    onClose: () => console.log('Close panel'),
  },
}

export const ManyTasks: Story = {
  args: {
    isOpen: true,
    channelName: 'dev-tasks',
    members: mockMembers.slice(0, 3),
    pinnedMessages: mockPinnedMessages.slice(0, 1),
    linkedTasks: [
      ...mockLinkedTasks,
      { id: 't5', title: 'Implement voice room reconnection logic', status: 'backlog' },
      { id: 't6', title: 'Add typing indicators to threads', status: 'in_progress', priority: 'low' },
      { id: 't7', title: 'Create agent spawn templates', status: 'done' },
    ],
    onClose: () => console.log('Close panel'),
  },
}
