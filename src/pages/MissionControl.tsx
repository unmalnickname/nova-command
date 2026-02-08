import { useState } from 'react'
import { ServerRail } from '@/components/organisms/ServerRail'
import { ChannelSidebar } from '@/components/organisms/ChannelSidebar'
import { ActivityFeed } from '@/components/organisms/ActivityFeed'
import { TelemetryPanel } from '@/components/organisms/TelemetryPanel'
import { ThreadPanel } from '@/components/organisms/ThreadPanel'
import { ContextPanel } from '@/components/organisms/ContextPanel'
import { DevHighlight } from '@/components/dev'
import {
  useAgentsForTelemetry,
  useAgentsAsMembers,
  useAgentMetrics,
  useChannelMessages,
  useMissionControlChannel,
  useSendChannelMessage,
  useAddMessageReaction,
  usePinMessageMutation,
  useThreadRepliesHook,
  usePinnedChannelMessages,
  useLinkedChannelTasks,
  useCategoriesWithChannels,
  useServersForRail,
  useSetActiveServerMutation,
} from '@/hooks/useMissionControl'
import type { Id } from '../../convex/_generated/dataModel'
import type { Server } from '@/components/organisms/ServerRail'
import type { ChannelCategory } from '@/components/organisms/ChannelSidebar'
import type { Agent } from '@/components/organisms/TelemetryPanel'
import type { ActivityMessage } from '@/components/organisms/ActivityFeed'
import type { ThreadReply } from '@/components/organisms/ThreadPanel'
import type { PinnedMessage, LinkedTask } from '@/components/organisms/ContextPanel'

// Fallback servers (used while Convex is loading)
const fallbackServers: Server[] = [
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

// Mock agents fallback (used while Convex is loading)
const fallbackAgents: Agent[] = [
  { id: 'loading', name: 'Loading...', role: 'Agent', status: 'offline', activity: [0, 0, 0, 0, 0] },
]

const mockPinnedMessages: PinnedMessage[] = [
  { id: 'p1', author: 'Cmdr. Shepard', content: 'Remember: All deployments must go through the war-room voice channel for approval.', timestamp: 'Feb 5', pinned_by: 'Nova' },
  { id: 'p2', author: 'Friday', content: 'New API rate limits: 1000 req/min for standard agents, 5000 for premium.', timestamp: 'Feb 3', pinned_by: 'Cmdr. Shepard' },
]

// Fallback linked tasks (used while Convex is loading)
const fallbackLinkedTasks: LinkedTask[] = []

const mockThreadReplies: ThreadReply[] = [
  { id: 'r1', author: { name: 'Nova', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=nova', isAgent: true }, content: 'I can help review the PR once it\'s ready.', timestamp: '09:21 AM' },
  { id: 'r2', author: { name: 'Cmdr. Shepard', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=shepard' }, content: 'Great teamwork! Let\'s get this deployed today.', timestamp: '09:25 AM', reactions: [{ emoji: '🚀', count: 2, reacted: true }] },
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
  const [activeChannelId, setActiveChannelId] = useState('mission')
  const [messages, setMessages] = useState(mockMessages)
  const [threadMessage, setThreadMessage] = useState<ActivityMessage | null>(null)
  const [showContextPanel, setShowContextPanel] = useState(false)

  // Convex data - Servers
  const servers = useServersForRail()
  const setActiveServer = useSetActiveServerMutation()
  const activeServer = servers?.find(s => s.isActive)
  const activeServerId = activeServer?.id || servers?.[0]?.id || '1'

  // Convex data - Agents
  const agents = useAgentsForTelemetry()
  const members = useAgentsAsMembers()
  const { activeAgents, totalAgents } = useAgentMetrics()

  // Real-time messages
  const channelId = useMissionControlChannel()
  const convexMessages = useChannelMessages(channelId)
  const sendMessage = useSendChannelMessage()
  const addReaction = useAddMessageReaction()
  const pinMessage = usePinMessageMutation()
  const pinnedMessages = usePinnedChannelMessages(channelId)

  // Thread replies
  const threadMessageId = threadMessage?.id as Id<"messages"> | undefined
  const threadReplies = useThreadRepliesHook(threadMessageId)

  // Linked tasks for the channel
  const linkedTasks = useLinkedChannelTasks(channelId)

  // Categories with channels from Convex
  const convexCategories = useCategoriesWithChannels()

  // Use Convex messages if available, otherwise fall back to mock
  const displayMessages = convexMessages && convexMessages.length > 0 ? convexMessages : messages

  // Use Convex pinned messages if available
  const displayPinnedMessages = pinnedMessages || mockPinnedMessages

  // Use Convex categories if available, otherwise fall back to mock
  const displayCategories = convexCategories || mockCategories

  const handleSendMessage = async (content: string) => {
    // Send to Convex if channel exists
    if (channelId) {
      await sendMessage({
        channelId,
        authorName: 'Cmdr. Shepard',
        authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=shepard',
        authorRole: 'Commander',
        authorColor: '#5865F2',
        isAgent: false,
        content,
      })
    } else {
      // Fall back to local state if no channel
      const newMessage: ActivityMessage = {
        id: `m${Date.now()}`,
        type: 'user',
        author: { name: 'Cmdr. Shepard', role: 'Commander', color: '#5865F2', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=shepard' },
        content,
        timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }),
      }
      setMessages([...messages, newMessage])
    }
  }

  const handleOpenThread = (message: ActivityMessage) => {
    setThreadMessage(message)
    setShowContextPanel(false) // Close context panel when opening thread
  }

  const handleCloseThread = () => {
    setThreadMessage(null)
  }

  const handleToggleContextPanel = () => {
    setShowContextPanel(!showContextPanel)
    if (!showContextPanel) {
      setThreadMessage(null) // Close thread when opening context panel
    }
  }

  // These handlers are ready for when ActivityFeed supports onReact/onPin callbacks
  const _handleReact = async (messageId: string, emoji: string) => {
    await addReaction({
      messageId: messageId as Id<"messages">,
      emoji,
      userId: 'user-shepard',
    })
  }

  const _handlePin = async (messageId: string) => {
    await pinMessage({
      messageId: messageId as Id<"messages">,
      pinnedBy: 'Cmdr. Shepard',
    })
  }

  // Expose handlers to console for testing
  if (typeof window !== 'undefined') {
    (window as unknown as Record<string, unknown>).__novaHandlers = { react: _handleReact, pin: _handlePin }
  }

  const handleSendReply = async (content: string) => {
    if (channelId && threadMessage) {
      await sendMessage({
        channelId,
        authorName: 'Cmdr. Shepard',
        authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=shepard',
        authorRole: 'Commander',
        authorColor: '#5865F2',
        isAgent: false,
        content,
        threadId: threadMessage.id as Id<"messages">,
      })
    }
  }

  // Use Convex servers if available
  const displayServers = servers || fallbackServers

  // Handle server click - set active in Convex
  const handleServerClick = async (server: Server) => {
    try {
      await setActiveServer({ id: server.id as Id<"servers"> })
    } catch (e) {
      console.error('Failed to set active server:', e)
    }
  }

  return (
    <div className="h-screen flex overflow-hidden">
      <ServerRail
        servers={displayServers}
        activeServerId={activeServerId}
        onServerClick={handleServerClick}
      />
      <ChannelSidebar
        title="NOVA COMMAND"
        tag={activeServer?.name || "Alpha-7"}
        categories={displayCategories}
        activeChannelId={activeChannelId}
        onChannelClick={(channel) => setActiveChannelId(channel.id)}
        voiceConnected={true}
        voiceLatency="12ms"
        voiceRegion="US-East"
      />
      <DevHighlight
        componentName="ActivityFeed"
        filePath="src/components/organisms/ActivityFeed"
        changeType="added"
        description="Main chat feed with A2UI embeds, reactions, and floating input"
      >
        <ActivityFeed
          channelName="mission-control"
          channelDescription="Primary command interface for Alpha-7 operations"
          messages={displayMessages}
          currentDate="Today, February 7"
          onSendMessage={handleSendMessage}
          typingAgents={convexMessages ? [] : ['Friday']}
          onOpenThread={handleOpenThread}
          onToggleContextPanel={handleToggleContextPanel}
          showContextPanelButton={!threadMessage}
        />
      </DevHighlight>

      {/* Thread Panel - slides in from right */}
      <ThreadPanel
        isOpen={!!threadMessage}
        onClose={handleCloseThread}
        parentMessage={threadMessage || undefined}
        replies={threadReplies || mockThreadReplies}
        channelName="mission-control"
        onSendReply={handleSendReply}
      />

      {/* Context Panel - slides in from right */}
      <ContextPanel
        isOpen={showContextPanel && !threadMessage}
        onClose={() => setShowContextPanel(false)}
        channelName="mission-control"
        members={members || []}
        pinnedMessages={displayPinnedMessages}
        linkedTasks={linkedTasks || fallbackLinkedTasks}
      />

      {/* Telemetry Panel - always visible on large screens */}
      <DevHighlight
        componentName="TelemetryPanel"
        filePath="src/components/organisms/TelemetryPanel"
        changeType="modified"
        description="Right sidebar with agent metrics and task progress"
      >
        <TelemetryPanel
          activeAgents={activeAgents}
          totalAgents={totalAgents}
          costPerHour="$4.20"
          costWarning={totalAgents > 10}
          agents={agents || fallbackAgents}
          pendingTasks={45}
          taskProgress={75}
          estimatedCompletion="12m"
          highPriorityTasks={3}
          systemIntegrity={98}
          className="hidden xl:flex"
        />
      </DevHighlight>
    </div>
  )
}
