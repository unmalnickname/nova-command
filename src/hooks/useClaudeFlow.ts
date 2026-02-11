/**
 * Claude-Flow Integration Hooks
 *
 * React hooks for interacting with claude-flow through Convex.
 * These hooks provide real-time updates for agent delegation,
 * stream viewing, and task management.
 */

import { useQuery, useMutation, useAction } from 'convex/react'
import { useCallback, useMemo } from 'react'
import { api } from '../../convex/_generated/api'
import type { Id } from '../../convex/_generated/dataModel'

// ============================================
// DELEGATION HOOKS
// ============================================

/**
 * Hook for delegating tasks to agents via claude-flow
 */
export function useDelegateTask() {
  const delegateMutation = useAction(api.tasks.delegate)

  const delegate = useCallback(
    async (params: {
      agentId: Id<'agents'>
      prompt: string
      priority?: 'low' | 'medium' | 'high'
      taskId?: Id<'tasks'>
    }) => {
      return await delegateMutation(params)
    },
    [delegateMutation]
  )

  return { delegate }
}

/**
 * Hook for stopping active tasks/streams
 */
export function useStopTask() {
  const stopMutation = useMutation(api.tasks.stopTask)

  const stop = useCallback(
    async (params: {
      taskId?: Id<'tasks'>
      runId?: string
      reason?: string
    }) => {
      return await stopMutation(params)
    },
    [stopMutation]
  )

  return { stop }
}

/**
 * Hook for getting delegation status by runId
 */
export function useDelegationStatus(runId: string | undefined) {
  return useQuery(api.tasks.getDelegationStatus, runId ? { runId } : 'skip')
}

// ============================================
// AGENT CLAUDE-FLOW HOOKS
// ============================================

/**
 * Hook for linking an agent to a claude-flow agent ID
 */
export function useLinkClaudeFlow() {
  const linkMutation = useMutation(api.agents.linkClaudeFlow)

  const link = useCallback(
    async (agentId: Id<'agents'>, claudeFlowId: string) => {
      return await linkMutation({ agentId, claudeFlowId })
    },
    [linkMutation]
  )

  return { link }
}

/**
 * Hook for unlinking an agent from claude-flow
 */
export function useUnlinkClaudeFlow() {
  const unlinkMutation = useMutation(api.agents.unlinkClaudeFlow)

  const unlink = useCallback(
    async (agentId: Id<'agents'>) => {
      return await unlinkMutation({ agentId })
    },
    [unlinkMutation]
  )

  return { unlink }
}

/**
 * Hook for getting agent by claude-flow ID
 */
export function useAgentByClaudeFlowId(claudeFlowId: string | undefined) {
  return useQuery(
    api.agents.getByClaudeFlowId,
    claudeFlowId ? { claudeFlowId } : 'skip'
  )
}

/**
 * Hook for updating agent properties
 */
export function useUpdateAgent() {
  return useMutation(api.agents.updateAgent)
}

// ============================================
// STREAM MANAGEMENT HOOKS
// ============================================

/**
 * Hook for managing real-time agent streams from claude-flow
 */
export function useAgentStream(agentId: Id<'agents'> | undefined) {
  const activeStream = useQuery(
    api.openclaw.getActiveStream,
    agentId ? { agentId } : 'skip'
  )

  const { stop } = useStopTask()

  const stopStream = useCallback(
    async (reason?: string) => {
      if (activeStream?.runId) {
        return await stop({ runId: activeStream.runId, reason })
      }
    },
    [activeStream, stop]
  )

  return {
    stream: activeStream,
    isRunning: activeStream?.status === 'running',
    progress: activeStream?.progress ?? 0,
    chunks: activeStream?.chunks ?? [],
    stopStream,
  }
}

/**
 * Hook for listing all active claude-flow streams
 */
export function useActiveClaudeFlowStreams() {
  const allStreams = useQuery(api.openclaw.getAllActiveStreams)

  // Filter to only claude-flow sourced streams
  const claudeFlowStreams = useMemo(() => {
    if (!allStreams) return []
    return allStreams.filter((stream) => stream.source === 'claude-flow')
  }, [allStreams])

  return {
    streams: claudeFlowStreams,
    totalCount: claudeFlowStreams.length,
    isLoading: allStreams === undefined,
  }
}

// ============================================
// COMBINED WORKFLOW HOOKS
// ============================================

/**
 * Complete hook for the delegation workflow
 * Combines delegation, status tracking, and stream management
 */
export function useClaudeFlowDelegation(agentId: Id<'agents'> | undefined) {
  const { delegate } = useDelegateTask()
  const { stop } = useStopTask()
  const agentStream = useAgentStream(agentId)
  const updateAgent = useUpdateAgent()

  const delegateTask = useCallback(
    async (
      prompt: string,
      options?: {
        priority?: 'low' | 'medium' | 'high'
        taskId?: Id<'tasks'>
      }
    ) => {
      if (!agentId) throw new Error('No agent selected')

      return await delegate({
        agentId,
        prompt,
        ...options,
      })
    },
    [agentId, delegate]
  )

  const stopExecution = useCallback(
    async (reason?: string) => {
      if (agentStream.stream?.runId) {
        return await stop({ runId: agentStream.stream.runId, reason })
      }
    },
    [agentStream.stream, stop]
  )

  const setAgentStatus = useCallback(
    async (
      status: 'online' | 'idle' | 'busy' | 'offline' | 'active',
      statusText?: string
    ) => {
      if (!agentId) return
      await updateAgent({ id: agentId, status, statusText })
    },
    [agentId, updateAgent]
  )

  return {
    // Delegation
    delegateTask,
    stopExecution,
    setAgentStatus,

    // Stream state
    isExecuting: agentStream.isRunning,
    currentStream: agentStream.stream,
    progress: agentStream.progress,
    streamChunks: agentStream.chunks,
  }
}

/**
 * Hook for the complete delegation modal workflow
 */
export function useDelegationModal() {
  const { delegate } = useDelegateTask()

  // State for the modal workflow
  const submitDelegation = useCallback(
    async (params: {
      agentId: Id<'agents'>
      prompt: string
      priority?: 'low' | 'medium' | 'high'
    }) => {
      try {
        const result = await delegate(params)
        return { success: true, ...result }
      } catch (error) {
        return { success: false, error: String(error) }
      }
    },
    [delegate]
  )

  return {
    submitDelegation,
  }
}

// ============================================
// TELEMETRY HOOKS
// ============================================

/**
 * Hook for claude-flow telemetry data
 */
export function useClaudeFlowTelemetry() {
  const agents = useQuery(api.agents.listWithHeartbeats)
  const allStreams = useQuery(api.openclaw.getAllActiveStreams)

  const metrics = useMemo(() => {
    if (!agents || !allStreams) return null

    // Agents linked to claude-flow
    const linkedAgents = agents.filter((a) => a.claudeFlowId)

    // Active claude-flow runs
    const activeClaudeFlowRuns = allStreams.filter(
      (s) => s.source === 'claude-flow'
    )

    // Calculate success rate from completed streams today
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    return {
      connected: linkedAgents.length > 0,
      linkedAgentCount: linkedAgents.length,
      activeRuns: activeClaudeFlowRuns.length,
      healthyAgents: agents.filter((a) => a.isHealthy).length,
      totalAgents: agents.length,
    }
  }, [agents, allStreams])

  return {
    metrics,
    isLoading: agents === undefined || allStreams === undefined,
  }
}

// ============================================
// ALIASES (for test compatibility)
// ============================================

/**
 * Alias for useStopTask - used in tests as useForceStopAgent
 */
export function useForceStopAgent() {
  const { stop } = useStopTask()
  return {
    stop,
    forceStop: stop,
    isLoading: false,
  }
}

/**
 * Alias for useClaudeFlowTelemetry - used in tests as useClaudeFlowStatus
 */
export function useClaudeFlowStatus() {
  const { metrics, isLoading } = useClaudeFlowTelemetry()
  return {
    connected: metrics?.connected ?? false,
    activeRuns: metrics?.activeRuns ?? 0,
    isLoading,
  }
}
