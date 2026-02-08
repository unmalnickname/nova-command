import { useQuery, useMutation } from 'convex/react'
import { api } from '../../convex/_generated/api'
import type { Id } from '../../convex/_generated/dataModel'
import type { Agent } from '@/components/organisms/TelemetryPanel'
import type { ChannelMember, LinkedTask } from '@/components/organisms/ContextPanel'
import type { ActivityMessage } from '@/components/organisms/ActivityFeed'

// Transform Convex agents to TelemetryPanel Agent format
export function useAgentsForTelemetry(): Agent[] | undefined {
  const agents = useQuery(api.agents.list)

  if (!agents) return undefined

  return agents.map(agent => ({
    id: agent._id,
    name: agent.name,
    role: agent.role,
    avatar: agent.avatar,
    status: mapStatus(agent.status),
    statusText: agent.statusText,
    activity: generateRandomActivity(), // Placeholder - would come from real metrics
  }))
}

// Transform Convex agents to ContextPanel ChannelMember format
export function useAgentsAsMembers(): ChannelMember[] | undefined {
  const agents = useQuery(api.agents.list)

  if (!agents) return undefined

  return agents.map(agent => ({
    id: agent._id,
    name: agent.name,
    role: agent.role,
    avatar: agent.avatar,
    status: mapStatus(agent.status),
    isAgent: true,
  }))
}

// Get agents for @mention dropdown
export function useMentionableAgents() {
  const agents = useQuery(api.agents.listOnline)

  if (!agents) return []

  return agents.map(agent => ({
    id: agent._id,
    name: agent.name,
    role: agent.role,
    avatar: agent.avatar,
    status: mapStatus(agent.status),
  }))
}

// Map Convex status to component status
function mapStatus(status: string): 'online' | 'idle' | 'busy' | 'offline' {
  switch (status) {
    case 'online':
    case 'active':
      return 'online'
    case 'idle':
      return 'idle'
    case 'busy':
      return 'busy'
    default:
      return 'offline'
  }
}

// Generate placeholder activity data
function generateRandomActivity(): number[] {
  return Array.from({ length: 5 }, () => Math.floor(Math.random() * 100))
}

// Calculate agent metrics
export function useAgentMetrics() {
  const agents = useQuery(api.agents.list)

  if (!agents) {
    return {
      activeAgents: 0,
      totalAgents: 0,
      onlineCount: 0,
      busyCount: 0,
    }
  }

  const onlineCount = agents.filter(a => a.status === 'online' || a.status === 'active').length
  const busyCount = agents.filter(a => a.status === 'busy').length
  const idleCount = agents.filter(a => a.status === 'idle').length

  return {
    activeAgents: onlineCount + busyCount + idleCount,
    totalAgents: agents.length,
    onlineCount,
    busyCount,
  }
}

// Use send message mutation
export function useSendChannelMessage() {
  return useMutation(api.messages.send)
}

// Get messages for a channel and transform to ActivityMessage format
export function useChannelMessages(channelId: Id<"channels"> | undefined): ActivityMessage[] | undefined {
  const messages = useQuery(
    api.messages.listByChannel,
    channelId ? { channelId } : "skip"
  )

  if (!messages || messages.length === 0) return undefined

  try {
    return messages.map(msg => ({
      id: String(msg._id),
      type: msg.isAgent ? 'agent' : 'user' as const,
      author: {
        id: msg.authorId ? String(msg.authorId) : undefined,
        name: msg.authorName,
        role: msg.authorRole,
        avatar: msg.authorAvatar,
        color: msg.authorColor,
        isAgent: msg.isAgent,
      },
      content: msg.content,
      timestamp: formatTimestamp(msg._creationTime),
      // embeds are already parsed by the Convex query
      embeds: msg.embeds as unknown as ActivityMessage['embeds'],
      reactions: msg.reactions?.map(r => ({
        emoji: r.emoji,
        count: r.count,
        reacted: false,
      })),
      isPinned: msg.isPinned,
    }))
  } catch (e) {
    console.error('Error transforming channel messages:', e)
    return undefined
  }
}

// Format timestamp from Convex _creationTime
function formatTimestamp(creationTime: number): string {
  const date = new Date(creationTime)
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  })
}

// Get or create the mission-control channel
export function useMissionControlChannel() {
  const channels = useQuery(api.channels.list)

  if (!channels) return undefined

  // Find mission-control channel
  const missionControl = channels.find(c => c.name === 'mission-control')
  return missionControl?._id
}

// Hook to send a message to mission-control
export function useSendMissionControlMessage() {
  const sendMessage = useMutation(api.messages.send)
  const channelId = useMissionControlChannel()

  return async (content: string, authorName: string = 'You', authorRole?: string) => {
    if (!channelId) {
      console.warn('Channel not found, message not sent')
      return
    }

    await sendMessage({
      channelId,
      authorName,
      authorRole,
      authorColor: '#5865F2',
      isAgent: false,
      content,
    })
  }
}

// Get channel by name
export function useChannelByName(name: string) {
  const channels = useQuery(api.channels.list)

  if (!channels) return undefined

  return channels.find(c => c.name === name)
}

// Hook to add reaction to a message
export function useAddMessageReaction() {
  return useMutation(api.messages.addReaction)
}

// Hook to pin/unpin a message
export function usePinMessageMutation() {
  return useMutation(api.messages.pin)
}

// Get pinned messages for a channel (transformed)
export function usePinnedChannelMessages(channelId: Id<"channels"> | undefined) {
  const pinnedMessages = useQuery(
    api.messages.getPinned,
    channelId ? { channelId } : "skip"
  )

  if (!pinnedMessages || pinnedMessages.length === 0) return undefined

  try {
    return pinnedMessages
      .filter((msg): msg is NonNullable<typeof msg> => msg !== null)
      .map(msg => ({
        id: String(msg._id),
        author: msg.authorName,
        content: msg.content,
        timestamp: formatTimestamp(msg._creationTime),
        pinned_by: msg.pinnedBy || 'Unknown',
      }))
  } catch (e) {
    console.error('Error transforming pinned messages:', e)
    return undefined
  }
}

// Get thread replies (transformed)
export function useThreadRepliesHook(threadId: Id<"messages"> | undefined) {
  const replies = useQuery(
    api.messages.listThreadReplies,
    threadId ? { threadId } : "skip"
  )

  if (!replies || replies.length === 0) return undefined

  try {
    return replies.map(msg => ({
      id: String(msg._id),
      author: {
        name: msg.authorName,
        avatar: msg.authorAvatar,
        isAgent: msg.isAgent,
      },
      content: msg.content,
      timestamp: formatTimestamp(msg._creationTime),
    }))
  } catch (e) {
    console.error('Error transforming thread replies:', e)
    return undefined
  }
}

// Get linked tasks for a channel (transformed to LinkedTask format)
export function useLinkedChannelTasks(channelId: Id<"channels"> | undefined) {
  const tasks = useQuery(
    api.tasks.listByChannel,
    channelId ? { channelId } : "skip"
  )
  const agents = useQuery(api.agents.list)

  if (!tasks || tasks.length === 0) return undefined

  try {
    // Create agent lookup map for resolving assignee names
    const agentMap = new Map(agents?.map(a => [a._id, a.name]) || [])

    return tasks.map(task => {
      // Get first assignee name if available
      const assigneeName = task.assigneeIds?.[0]
        ? agentMap.get(task.assigneeIds[0])
        : undefined

      // Map status to expected format (backlog, in_progress, done)
      const normalizedStatus = mapTaskStatus(task.status)

      return {
        id: String(task._id),
        title: task.title,
        status: normalizedStatus,
        assignee: assigneeName,
        priority: task.priority,
      }
    })
  } catch (e) {
    console.error('Error transforming linked tasks:', e)
    return undefined
  }
}

// Map various task statuses to the LinkedTask expected format
function mapTaskStatus(status: string): 'backlog' | 'in_progress' | 'done' {
  switch (status) {
    case 'done':
    case 'completed':
      return 'done'
    case 'in_progress':
    case 'ai_processing':
    case 'review':
      return 'in_progress'
    default:
      return 'backlog'
  }
}

// Get categories with channels for sidebar
export function useCategoriesWithChannels() {
  const data = useQuery(api.categories.listWithChannels)

  if (!data || data.length === 0) return undefined

  try {
    return data.map(category => ({
      id: String(category._id),
      name: category.name,
      channels: (category.channels || []).map(channel => ({
        id: String(channel._id),
        name: channel.name,
        type: channel.type as 'text' | 'voice' | 'locked',
        hasAlert: channel.hasAlert,
        unread: channel.unread,
        userCount: channel.userCount,
      })),
    }))
  } catch (e) {
    console.error('Error transforming categories:', e)
    return undefined
  }
}
