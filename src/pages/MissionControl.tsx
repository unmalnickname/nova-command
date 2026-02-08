import { useState } from 'react'
import { ServerRail } from '@/components/organisms/ServerRail'
import { ChannelSidebar } from '@/components/organisms/ChannelSidebar'
import { ActivityFeed } from '@/components/organisms/ActivityFeed'
import { TelemetryPanel } from '@/components/organisms/TelemetryPanel'
import type { Server } from '@/components/organisms/ServerRail'
import type { Channel, ChannelCategory } from '@/components/organisms/ChannelSidebar'
import type { Agent } from '@/components/organisms/TelemetryPanel'
import type { ActivityMessage } from '@/components/organisms/ActivityFeed'

// Mock data
const mockServers: Server[] = [
  { id: '1', name: 'Alpha-7', isActive: true },
  { id: '2', name: 'Beta-2' },
  { id: '3', name: 'Gamma-7' },
]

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
      { id: 'budget', name: 'budget-tracking', type: 'text' },
      { id: 'deployments', name: 'deployments', type: 'text' },
    ],
  },
  {
    id: 'dev',
    name: 'Development',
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

const mockAgents: Agent[] = [
  {
    id: 'a1',
    name: 'Research-Bot-01',
    role: 'Analyst',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=research',
    status: 'online',
    statusText: 'Thinking...',
    activity: [30, 60, 45, 80, 50],
  },
  {
    id: 'a2',
    name: 'Coder-X',
    role: 'Dev',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=coder',
    status: 'idle',
    activity: [20, 20, 20, 20, 20],
  },
  {
    id: 'a3',
    name: 'Copy-Writer-Alpha',
    role: 'Writer',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=writer',
    status: 'busy',
    statusText: 'High Latency',
    activity: [90, 85, 95, 80, 90],
  },
  {
    id: 'a4',
    name: 'Market-Gpt-4',
    role: 'Marketing',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=market',
    status: 'offline',
  },
]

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

export const MissionControl = () => {
  const [activeServerId, setActiveServerId] = useState('1')
  const [activeChannelId, setActiveChannelId] = useState('mission')
  const [messages, setMessages] = useState(mockMessages)

  const handleSendMessage = (content: string) => {
    const newMessage: ActivityMessage = {
      id: `m${Date.now()}`,
      type: 'system',
      author: { name: 'YOU', role: 'Commander', color: '#5865F2' },
      content,
      timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
    }
    setMessages([...messages, newMessage])
  }

  return (
    <div className="h-screen flex overflow-hidden">
      <ServerRail
        servers={mockServers}
        activeServerId={activeServerId}
        onServerClick={(server) => setActiveServerId(server.id)}
      />
      <ChannelSidebar
        title="NOVA COMMAND"
        tag="Alpha-7"
        categories={mockCategories}
        activeChannelId={activeChannelId}
        onChannelClick={(channel) => setActiveChannelId(channel.id)}
        voiceConnected={true}
        voiceLatency="12ms"
        voiceRegion="US-East"
      />
      <ActivityFeed
        channelName="mission-control"
        channelDescription="Primary command interface for Alpha-7 operations"
        messages={messages}
        currentDate="Today, February 7"
        onSendMessage={handleSendMessage}
        typingAgents={['Friday']}
      />
      <TelemetryPanel
        activeAgents={12}
        totalAgents={15}
        costPerHour="$4.20"
        costWarning={true}
        agents={mockAgents}
        pendingTasks={45}
        taskProgress={75}
        estimatedCompletion="12m"
        highPriorityTasks={3}
        systemIntegrity={98}
      />
    </div>
  )
}
