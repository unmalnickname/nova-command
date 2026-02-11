import type { Meta, StoryObj } from '@storybook/react-vite'
import { ActivityFeed } from './ActivityFeed'
import type { ActivityMessage } from './ActivityFeed'
import { getTodayFormatted } from '@/utils/date'

const meta: Meta<typeof ActivityFeed> = {
  title: 'Organisms/ActivityFeed',
  component: ActivityFeed,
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
type Story = StoryObj<typeof ActivityFeed>

const mockMessages: ActivityMessage[] = [
  {
    id: 'm1',
    type: 'system',
    author: { id: 'system', name: 'NOVA COMMAND', role: 'Root', color: '#5865F2', isAgent: true },
    content: 'Session initialized. All agents are online and ready.',
    timestamp: '09:00 AM',
    embeds: [{
      type: 'card',
      title: 'System Status',
      description: 'All 4 agents connected. Latency: 12ms. Memory: 2.4GB/8GB.',
      actions: [{ label: 'View Details' }, { label: 'Run Diagnostics', primary: true }]
    }]
  },
  {
    id: 'm2',
    type: 'agent',
    author: { id: 'friday', name: 'Friday', role: 'Developer', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=friday', color: '#00e5ff', isAgent: true },
    content: "I've analyzed the codebase. Found 3 areas that need optimization.",
    timestamp: '09:15 AM',
    embeds: [{
      type: 'code',
      title: 'Performance Analysis',
      language: 'typescript',
      code: `// Hot path identified in data processing
const processData = async (items: Item[]) => {
  // Current: O(n²) - needs optimization
  return items.filter(i => items.some(j => j.id === i.ref));
};`
    }],
    reactions: [{ emoji: '👍', count: 2, reacted: true }, { emoji: '🔥', count: 1, reacted: false }]
  },
  {
    id: 'm3',
    type: 'user',
    author: { id: 'user', name: 'Cmdr. Shepard', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=shepard', status: 'online' },
    content: '@Friday Can you create a PR with the fix?',
    timestamp: '09:18 AM',
  },
  {
    id: 'm4',
    type: 'agent',
    author: { id: 'friday', name: 'Friday', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=friday', color: '#00e5ff', isAgent: true },
    content: 'Creating the pull request now...',
    timestamp: '09:19 AM',
    isStreaming: true,
    embeds: [{
      type: 'action',
      title: 'Pull Request #247',
      description: 'fix: Optimize data processing with Set lookup',
      actions: [{ label: 'View PR', primary: true }, { label: 'Approve' }]
    }]
  },
  {
    id: 'm5',
    type: 'agent',
    author: { id: 'nova', name: 'Nova', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=nova', color: '#a855f7', isAgent: true },
    content: "I'll monitor the deployment once the PR is merged. Current pipeline status:",
    timestamp: '09:20 AM',
    replyTo: { author: 'Friday', content: 'Creating the pull request now...' },
    embeds: [{
      type: 'chart',
      title: 'Deployment Pipeline',
      data: { stages: ['Build', 'Test', 'Deploy'], current: 0 }
    }],
    reactions: [{ emoji: '🚀', count: 1, reacted: false }]
  }
]

export const Default: Story = {
  args: {
    channelName: 'mission-control',
    channelDescription: 'Primary command interface for Alpha-7 operations',
    messages: mockMessages,
    currentDate: getTodayFormatted('long'),
    typingAgents: ['Friday'],
  },
}

export const EmptyState: Story = {
  args: {
    channelName: 'new-channel',
    channelDescription: 'A fresh channel with no messages',
    messages: [],
    currentDate: 'Today',
  },
}

export const WithMentions: Story = {
  args: {
    channelName: 'dev-tasks',
    channelDescription: 'Development task discussions',
    messages: mockMessages.slice(0, 2),
    currentDate: 'Today',
  },
  parameters: {
    docs: {
      description: {
        story: 'Type @ in the input to see the mentions autocomplete dropdown.',
      },
    },
  },
}
