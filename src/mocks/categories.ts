import type { ChannelCategory } from '@/components/organisms/ChannelSidebar'

export const mockCategories: ChannelCategory[] = [
  {
    id: 'general',
    name: 'General',
    categoryName: 'general',
    channels: [
      { id: 'announcements', name: 'announcements', type: 'locked' },
      { id: 'general', name: 'general', type: 'text', unread: true },
      { id: 'introductions', name: 'introductions', type: 'text' },
    ],
  },
  {
    id: 'ops',
    name: 'Operations',
    categoryName: 'operations',
    channels: [
      { id: 'mission', name: 'mission-control', type: 'text', hasAlert: true },
      { id: 'alerts', name: 'alerts-log', type: 'text', unread: true },
      { id: 'budget', name: 'budget-tracking', type: 'text' },
      { id: 'deployments', name: 'deployments', type: 'text' },
    ],
  },
  {
    id: 'dev',
    name: 'Development',
    categoryName: 'development',
    channels: [
      { id: 'dev-tasks', name: 'dev-tasks', type: 'text', unread: true },
      { id: 'code-review', name: 'code-review', type: 'text' },
      { id: 'bugs', name: 'bug-reports', type: 'text', hasAlert: true },
      { id: 'releases', name: 'releases', type: 'locked' },
    ],
  },
  {
    id: 'swarms',
    name: 'Agent Swarms',
    categoryName: 'agent swarms',
    channels: [
      { id: 'research', name: 'research-team', type: 'text', userCount: 4 },
      { id: 'coders', name: 'code-generators', type: 'text', userCount: 3 },
      { id: 'qa', name: 'qa-testing', type: 'text' },
      { id: 'content', name: 'content-writers', type: 'text', userCount: 2 },
    ],
  },
  {
    id: 'voice',
    name: 'Voice Uplink',
    categoryName: 'voice uplink',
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
      { id: 'standup', name: 'Daily Standup', type: 'voice' },
    ],
  },
]
