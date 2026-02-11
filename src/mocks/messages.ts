import type { ActivityMessage } from '@/components/organisms/ActivityFeed'
import type { ThreadReply } from '@/components/organisms/ThreadPanel'
import type { PinnedMessage } from '@/components/organisms/ContextPanel'

export const mockPinnedMessages: PinnedMessage[] = [
  { id: 'p1', author: 'Cmdr. Shepard', content: 'Remember: All deployments must go through the war-room voice channel for approval.', timestamp: 'Feb 5', pinned_by: 'Nova' },
  { id: 'p2', author: 'Friday', content: 'New API rate limits: 1000 req/min for standard agents, 5000 for premium.', timestamp: 'Feb 3', pinned_by: 'Cmdr. Shepard' },
]

export const mockThreadReplies: ThreadReply[] = [
  { id: 'r1', author: { name: 'Nova', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=nova', isAgent: true }, content: 'I can help review the PR once it\'s ready.', timestamp: '09:21 AM' },
  { id: 'r2', author: { name: 'Cmdr. Shepard', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=shepard' }, content: 'Great teamwork! Let\'s get this deployed today.', timestamp: '09:25 AM', reactions: [{ emoji: '🚀', count: 2, reacted: true }] },
]

export const mockMessages: ActivityMessage[] = [
  {
    id: 'm1',
    type: 'system',
    author: { id: 'system', name: 'NOVA COMMAND', role: 'Root', color: '#5865F2', isAgent: true },
    content: 'Session initialized. All agents are online and ready.',
    timestamp: '09:00 AM',
    embeds: [{
      type: 'card',
      title: 'System Status',
      description: 'All agents connected. Latency: 12ms. Memory: 2.4GB/8GB.',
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
