import { useQuery, useMutation } from 'convex/react'
import { api } from '../../convex/_generated/api'
import type { Id } from '../../convex/_generated/dataModel'
import type { Agent } from '@/components/organisms/TelemetryPanel'
import type { ChannelMember } from '@/components/organisms/ContextPanel'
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

  if (!messages) return undefined

  return messages.map(msg => ({
    id: msg._id,
    type: msg.isAgent ? 'agent' : 'user',
    author: {
      id: msg.authorId || undefined,
      name: msg.authorName,
      role: msg.authorRole,
      avatar: msg.authorAvatar,
      color: msg.authorColor,
      isAgent: msg.isAgent,
    },
    content: msg.content,
    timestamp: formatTimestamp(msg._creationTime),
    embeds: msg.embeds ? JSON.parse(msg.embeds) : undefined,
    reactions: msg.reactions?.map(r => ({
      emoji: r.emoji,
      count: r.count,
      reacted: false, // Would need user context to determine
    })),
    isPinned: msg.isPinned,
  }))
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
