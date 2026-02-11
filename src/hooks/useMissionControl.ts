/**
 * @deprecated Use feature-specific hooks from src/features/* instead
 * This file is maintained for backwards compatibility
 */

// Re-export from agents feature
export {
  useAgentsForTelemetry,
  useAgentsAsMembers,
  useMentionableAgents,
  useAgentMetrics,
  useUpdateAgentStatus,
  useCreateAgent,
  useCodexAgents,
  type CodexAgent,
} from '@/features/agents/hooks'

// Re-export from channels feature
export {
  useChannelByName,
  useCategoriesWithChannels,
  useCreateChannel,
} from '@/features/channels/hooks'

// Re-export from messages feature
export {
  useChannelMessages,
  useSendChannelMessage,
  useAddMessageReaction,
  usePinMessageMutation,
  usePinnedChannelMessages,
  useThreadRepliesHook,
  useMissionControlChannel,
  useSendMissionControlMessage,
} from '@/features/messages/hooks'

// Re-export from tasks feature
export {
  useLinkedChannelTasks,
  useCreateTask,
  useUpdateTaskStatus,
  useUpdateTask,
  useAddTaskComment,
  useDeleteTask,
  useTaskMetrics,
} from '@/features/tasks/hooks'

// Re-export from servers feature
export {
  useServersForRail,
  useServer,
  useCreateServer,
  useSetActiveServerMutation,
  useJoinServerByInvite,
  useDeleteServer,
  type ServerItem,
} from '@/features/servers/hooks'

// Re-export from streams feature
export {
  useAgentActiveStream,
  useAllAgentStreams,
  useAgentStreamHistory,
  useStartStream,
  useAddStreamChunk,
  useEndStream,
  useSendHeartbeat,
  type StreamLine,
} from '@/features/streams/hooks'
