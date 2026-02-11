import type { Meta, StoryObj } from '@storybook/react-vite'
import { ThreadPanel } from './ThreadPanel'
import type { ActivityMessage } from '../ActivityFeed/ActivityFeed'
import type { ThreadReply } from './ThreadPanel'

const meta: Meta<typeof ThreadPanel> = {
  title: 'Organisms/ThreadPanel',
  component: ThreadPanel,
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
type Story = StoryObj<typeof ThreadPanel>

const mockParentMessage: ActivityMessage = {
  id: 'm1',
  type: 'agent',
  author: {
    id: 'friday',
    name: 'Friday',
    role: 'Developer',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=friday',
    color: '#00e5ff',
    isAgent: true,
  },
  content: "I've analyzed the codebase. Found 3 areas that need optimization.",
  timestamp: '09:15 AM',
  isPinned: false,
}

const mockReplies: ThreadReply[] = [
  {
    id: 'r1',
    author: {
      name: 'Nova',
      avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=nova',
      isAgent: true,
    },
    content: 'I can help review the optimizations once ready.',
    timestamp: '09:18 AM',
  },
  {
    id: 'r2',
    author: {
      name: 'Cmdr. Shepard',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=shepard',
    },
    content: 'Great work! Can you prioritize the database queries?',
    timestamp: '09:20 AM',
    reactions: [{ emoji: '👍', count: 2, reacted: true }],
  },
  {
    id: 'r3',
    author: {
      name: 'Friday',
      avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=friday',
      isAgent: true,
    },
    content: 'Already on it. The N+1 query in the user dashboard is the highest priority.',
    timestamp: '09:22 AM',
  },
]

export const Default: Story = {
  args: {
    isOpen: true,
    parentMessage: mockParentMessage,
    replies: mockReplies,
    channelName: 'mission-control',
    onClose: () => console.log('Close thread'),
    onSendReply: (content) => console.log('Reply:', content),
  },
}

export const NoReplies: Story = {
  args: {
    isOpen: true,
    parentMessage: mockParentMessage,
    replies: [],
    channelName: 'dev-tasks',
    onClose: () => console.log('Close thread'),
  },
}

export const ManyReplies: Story = {
  args: {
    isOpen: true,
    parentMessage: mockParentMessage,
    replies: [
      ...mockReplies,
      {
        id: 'r4',
        author: { name: 'Jarvis', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=jarvis', isAgent: true },
        content: 'I can run the performance tests once the changes are ready.',
        timestamp: '09:25 AM',
      },
      {
        id: 'r5',
        author: { name: 'Shuri', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=shuri', isAgent: true },
        content: 'Added this to the sprint backlog with high priority.',
        timestamp: '09:28 AM',
        reactions: [{ emoji: '🚀', count: 3, reacted: false }],
      },
    ],
    channelName: 'mission-control',
    onClose: () => console.log('Close thread'),
  },
}
