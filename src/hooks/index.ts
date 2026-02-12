// Hooks index file
// For new code, import directly from feature folders:
//   import { useAgentsForTelemetry } from '@/features/agents/hooks'

// Low-level Convex hooks
export {
  // Agent hooks
  useAgents,
  useOnlineAgents,
  useAgentHeartbeats,
  
  // Message hooks
  useMessages,
  useSendMessage,
  useAddReaction,
  usePinMessage,
  usePinnedMessages,
  useThreadReplies,
  
  // Task hooks  
  useTasksByStatus,
  useTasksByChannel,
  
  // Channel hooks
  useChannels,
  useChannel,
  
  // Server hooks
  useServers,
  useSetActiveServer,
  
  // Stream hooks
  useActiveStream,
  useAllActiveStreams,
  useRecentStreams,
  useStreamChunks,
  
  // Utility hooks
  useDbHealthCheck,
  type Id,
} from './useConvex'

// Note: useJoinServerByInvite is exported from feature hooks below

// Feature hooks (re-exported for convenience)
export {
  useAgentsForTelemetry,
  useAgentsAsMembers,
  useMentionableAgents,
  useAgentMetrics,
  useCreateAgent,
  useUpdateAgentStatus,
  useCodexAgents,
  type CodexAgent,
} from '@/features/agents/hooks'

export {
  useChannelByName,
  useCategoriesWithChannels,
  useCreateChannel,
} from '@/features/channels/hooks'

export {
  useChannelMessages,
  useSendChannelMessage,
  useAddMessageReaction,
  usePinMessageMutation,
  usePinnedChannelMessages,
  useThreadRepliesHook,
  useMissionControlChannel,
  useSendMissionControlMessage,
  useSendWithAgentResponse,
  useChatWithAgent,
} from '@/features/messages/hooks'

export {
  useTasks,
  useTasksByStatus as useTasksByStatusFeature,
  useLinkedChannelTasks,
  useTaskWithComments,
  useCreateTask,
  useUpdateTaskStatus,
  useUpdateTask,
  useAddTaskComment,
  useDeleteTask,
  useTaskMetrics,
} from '@/features/tasks/hooks'

export {
  useServersForRail,
  useServer,
  useCreateServer,
  useSetActiveServerMutation,
  useJoinServerByInvite,
  useDeleteServer,
  type ServerItem,
} from '@/features/servers/hooks'

export {
  useAgentActiveStream,
  useAllAgentStreams as useAllAgentStreamsFeature,
  useAgentStreamHistory,
  useStartStream,
  useAddStreamChunk,
  useEndStream,
  useSendHeartbeat,
  type StreamLine,
} from '@/features/streams/hooks'

// Legacy hooks (deprecated, use feature hooks instead)
export type {
  ServerItem as ServerItemLegacy,
  StreamLine as StreamLineLegacy,
} from './useMissionControl'

export * from './useTaskKanban'
export * from './useClaudeFlow'
export * from './useSystemHealth'
export * from './useWorker'

// Slash commands
export {
  useSlashCommands,
  useCommandParser,
  useCommandExecution,
  useSlashCommandAutocomplete,
  useSlashCommandInput,
} from '@/features/slashCommands'
