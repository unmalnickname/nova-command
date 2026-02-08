import { useQuery, useMutation } from 'convex/react'
import { api } from '../../convex/_generated/api'
import type { Id } from '../../convex/_generated/dataModel'

// Agents
export function useAgents() {
  return useQuery(api.agents.list)
}

export function useOnlineAgents() {
  return useQuery(api.agents.listOnline)
}

export function useUpdateAgentStatus() {
  return useMutation(api.agents.updateStatus)
}

// Messages
export function useMessages(channelId: Id<"channels"> | undefined) {
  return useQuery(
    api.messages.listByChannel,
    channelId ? { channelId } : "skip"
  )
}

export function useThreadReplies(threadId: Id<"messages"> | undefined) {
  return useQuery(
    api.messages.listThreadReplies,
    threadId ? { threadId } : "skip"
  )
}

export function useSendMessage() {
  return useMutation(api.messages.send)
}

export function useAddReaction() {
  return useMutation(api.messages.addReaction)
}

export function usePinMessage() {
  return useMutation(api.messages.pin)
}

export function usePinnedMessages(channelId: Id<"channels"> | undefined) {
  return useQuery(
    api.messages.getPinned,
    channelId ? { channelId } : "skip"
  )
}

// Tasks - see useTaskKanban.ts for rich task hooks with transformations
export function useTasksByStatus(status: string | undefined) {
  return useQuery(
    api.tasks.listByStatus,
    status ? { status } : "skip"
  )
}

export function useTasksByChannel(channelId: Id<"channels"> | undefined) {
  return useQuery(
    api.tasks.listByChannel,
    channelId ? { channelId } : "skip"
  )
}

// Channels
export function useChannels() {
  return useQuery(api.channels.list)
}

export function useChannel(channelId: Id<"channels"> | undefined) {
  return useQuery(
    api.channels.get,
    channelId ? { id: channelId } : "skip"
  )
}

export function useCreateChannel() {
  return useMutation(api.channels.create)
}

// OpenClaw Streaming
export function useActiveStream(agentId: Id<"agents"> | undefined) {
  return useQuery(
    api.openclaw.getActiveStream,
    agentId ? { agentId } : "skip"
  )
}

export function useRecentStreams(agentId: Id<"agents"> | undefined, limit?: number) {
  return useQuery(
    api.openclaw.getRecentStreams,
    agentId ? { agentId, limit } : "skip"
  )
}

export function useStreamChunks(runId: string | undefined) {
  return useQuery(
    api.openclaw.getStreamChunks,
    runId ? { runId } : "skip"
  )
}

export function useAllActiveStreams() {
  return useQuery(api.openclaw.getAllActiveStreams)
}

// Agent Heartbeats
export function useAgentHeartbeats() {
  return useQuery(api.agents.listWithHeartbeats)
}

// Servers
export function useServers() {
  return useQuery(api.servers.list)
}

export function useSetActiveServer() {
  return useMutation(api.servers.setActive)
}

export function useCreateServer() {
  return useMutation(api.servers.create)
}

// Re-export types
export type { Id }
