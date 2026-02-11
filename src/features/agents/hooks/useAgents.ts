import { useQuery, useMutation } from 'convex/react'
import { api } from '../../../../convex/_generated/api'
import type { Doc } from '../../../../convex/_generated/dataModel'
import type { Agent } from '@/components/organisms/TelemetryPanel'
import type { ChannelMember } from '@/components/organisms/ContextPanel'

// Agent with heartbeat data from agents.listWithHeartbeats
type AgentWithHeartbeat = Doc<'agents'> & {
  lastSeen?: number
  isHealthy: boolean
  hasActiveStream: boolean
  currentStreamProgress?: number
  currentStreamPrompt?: string
  activity?: number[]
}

// Transform Convex agents to TelemetryPanel Agent format
export function useAgentsForTelemetry(): { data: Agent[]; isLoading: boolean } {
  const agents = useQuery(api.agents.listWithHeartbeats)

  if (agents === undefined) {
    return { data: [], isLoading: true }
  }

  return {
    data: agents.map((agent: AgentWithHeartbeat) => ({
      id: agent._id,
      name: agent.name,
      role: agent.role,
      avatar: agent.avatar,
      status: mapStatus(agent.status),
      statusText: agent.statusText,
      activity: agent.activity || [0, 0, 0, 0, 0], // Use real activity from Convex
      lastSeen: agent.lastSeen,
      isHealthy: agent.isHealthy,
      hasActiveStream: agent.hasActiveStream,
    })),
    isLoading: false,
  }
}

// Transform Convex agents to ContextPanel ChannelMember format
export function useAgentsAsMembers(): { data: ChannelMember[]; isLoading: boolean } {
  const agents = useQuery(api.agents.list)

  if (agents === undefined) {
    return { data: [], isLoading: true }
  }

  return {
    data: agents.map((agent: Doc<'agents'>) => ({
      id: agent._id,
      name: agent.name,
      role: agent.role,
      avatar: agent.avatar,
      status: mapStatus(agent.status),
      isAgent: true,
    })),
    isLoading: false,
  }
}

// Get online agents for mentions
export function useMentionableAgents() {
  const agents = useQuery(api.agents.listOnline)

  if (!agents) return []

  return agents.map((agent: Doc<'agents'>) => ({
    id: agent._id,
    name: agent.name,
    role: agent.role,
    avatar: agent.avatar,
    status: mapStatus(agent.status),
  }))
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

  const onlineCount = agents.filter((a: Doc<'agents'>) => a.status === 'online' || a.status === 'active').length
  const busyCount = agents.filter((a: Doc<'agents'>) => a.status === 'busy').length
  const idleCount = agents.filter((a: Doc<'agents'>) => a.status === 'idle').length

  return {
    activeAgents: onlineCount + busyCount + idleCount,
    totalAgents: agents.length,
    onlineCount,
    busyCount,
  }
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

// Hook for updating agent status
export function useUpdateAgentStatus() {
  return useMutation(api.agents.updateStatus)
}

// Hook for creating an agent
export function useCreateAgent() {
  return useMutation(api.agents.create)
}

// ============================================
// CODEX AGENTS HOOK
// ============================================

export interface CodexAgent {
  id: string
  name: string
  role: string
  avatar?: string
  status: 'active' | 'idle' | 'offline'
  statusText: string
  lastSeen?: number
  isHealthy: boolean
  hasActiveStream: boolean
  currentStreamProgress?: number
  currentStreamPrompt?: string
}

// Get agents for the codex sidebar with stream status
export function useCodexAgents(): CodexAgent[] | undefined {
  const agents = useQuery(api.agents.listWithHeartbeats)

  if (!agents) return undefined

  return agents.map((agent: AgentWithHeartbeat) => ({
    id: String(agent._id),
    name: agent.name,
    role: agent.role,
    avatar: agent.avatar,
    status: mapCodexStatus(agent.status, agent.hasActiveStream),
    statusText: agent.hasActiveStream
      ? agent.currentStreamPrompt?.slice(0, 50) || 'Processing...'
      : agent.statusText || mapStatusText(agent.status),
    lastSeen: agent.lastSeen,
    isHealthy: agent.isHealthy,
    hasActiveStream: agent.hasActiveStream,
    currentStreamProgress: agent.currentStreamProgress,
    currentStreamPrompt: agent.currentStreamPrompt,
  }))
}

function mapCodexStatus(status: string, hasActiveStream: boolean): 'active' | 'idle' | 'offline' {
  if (hasActiveStream) return 'active'
  switch (status) {
    case 'online':
    case 'busy':
    case 'active':
      return 'active'
    case 'idle':
      return 'idle'
    default:
      return 'offline'
  }
}

function mapStatusText(status: string): string {
  switch (status) {
    case 'online':
    case 'active':
      return 'Ready'
    case 'busy':
      return 'Busy'
    case 'idle':
      return 'Idle - Awaiting task'
    default:
      return 'Offline'
  }
}
