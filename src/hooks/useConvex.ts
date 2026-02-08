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

// Tasks
export function useTasks() {
  return useQuery(api.tasks.list)
}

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

export function useTaskWithComments(taskId: Id<"tasks"> | undefined) {
  return useQuery(
    api.tasks.getWithComments,
    taskId ? { id: taskId } : "skip"
  )
}

export function useCreateTask() {
  return useMutation(api.tasks.create)
}

export function useUpdateTaskStatus() {
  return useMutation(api.tasks.updateStatus)
}

export function useUpdateTask() {
  return useMutation(api.tasks.update)
}

export function useAddTaskComment() {
  return useMutation(api.tasks.addComment)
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

// Re-export types
export type { Id }
