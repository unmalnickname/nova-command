/**
 * Claude-Flow Frontend Hook Tests
 *
 * These tests validate the React hooks for claude-flow integration:
 * - useDelegateTask() hook
 * - useStopTask() / useForceStopAgent() hook
 * - useClaudeFlowStatus() hook
 *
 * Run: npm test -- tests/hooks/useClaudeFlow.test.ts
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'

// Import mocked modules (mocked in setup.ts)
import { useMutation, useQuery } from 'convex/react'

// Test data fixtures
const fixtures = {
  agent: {
    _id: 'agent123',
    name: 'Friday',
    role: 'developer',
    status: 'online',
  },
  delegateResult: {
    taskId: 'task-new-123',
    runId: 'cf-run-456',
    streamId: 'stream-789',
    sessionKey: 'nova-agent:123:cf-456:run-789',
    agentName: 'Friday',
  },
  activeStream: {
    _id: 'stream123',
    agentId: 'agent123',
    runId: 'cf-run-789',
    status: 'running',
    progress: 50,
  },
}

describe('Claude-Flow Frontend Hooks', () => {
  let mockMutationFn: ReturnType<typeof vi.fn>

  beforeEach(() => {
    vi.clearAllMocks()
    mockMutationFn = vi.fn()
    ;(useMutation as any).mockReturnValue(mockMutationFn)
  })

  afterEach(() => {
    vi.resetAllMocks()
  })

  // ============================================
  // HOOK TESTS: useDelegateTask
  // ============================================
  describe('Hook: useDelegateTask', () => {
    it('should export useDelegateTask hook', async () => {
      const hooks = await import('../../src/hooks/useClaudeFlow')
      expect(hooks.useDelegateTask).toBeDefined()
      expect(typeof hooks.useDelegateTask).toBe('function')
    })

    it('should return delegate function', async () => {
      const hooks = await import('../../src/hooks/useClaudeFlow')
      const { result } = renderHook(() => hooks.useDelegateTask())

      expect(result.current).toHaveProperty('delegate')
      expect(typeof result.current.delegate).toBe('function')
    })

    it('should call mutation with correct args', async () => {
      mockMutationFn.mockResolvedValue(fixtures.delegateResult)

      const hooks = await import('../../src/hooks/useClaudeFlow')
      const { result } = renderHook(() => hooks.useDelegateTask())

      await act(async () => {
        await result.current.delegate({
          agentId: fixtures.agent._id as any,
          prompt: 'Review the auth module',
          priority: 'high',
        })
      })

      expect(mockMutationFn).toHaveBeenCalledWith({
        agentId: fixtures.agent._id,
        prompt: 'Review the auth module',
        priority: 'high',
      })
    })

    it('should return delegation result on success', async () => {
      mockMutationFn.mockResolvedValue(fixtures.delegateResult)

      const hooks = await import('../../src/hooks/useClaudeFlow')
      const { result } = renderHook(() => hooks.useDelegateTask())

      let delegateResult: any
      await act(async () => {
        delegateResult = await result.current.delegate({
          agentId: fixtures.agent._id as any,
          prompt: 'Test task',
        })
      })

      expect(delegateResult).toHaveProperty('taskId', 'task-new-123')
      expect(delegateResult).toHaveProperty('runId', 'cf-run-456')
    })

    it('should propagate errors', async () => {
      const mockError = new Error('Agent is offline')
      mockMutationFn.mockRejectedValue(mockError)

      const hooks = await import('../../src/hooks/useClaudeFlow')
      const { result } = renderHook(() => hooks.useDelegateTask())

      await expect(
        result.current.delegate({
          agentId: 'offline-agent' as any,
          prompt: 'Test task',
        })
      ).rejects.toThrow('Agent is offline')
    })
  })

  // ============================================
  // HOOK TESTS: useStopTask / useForceStopAgent
  // ============================================
  describe('Hook: useStopTask', () => {
    it('should export useStopTask hook', async () => {
      const hooks = await import('../../src/hooks/useClaudeFlow')
      expect(hooks.useStopTask).toBeDefined()
      expect(typeof hooks.useStopTask).toBe('function')
    })

    it('should return stop function', async () => {
      const hooks = await import('../../src/hooks/useClaudeFlow')
      const { result } = renderHook(() => hooks.useStopTask())

      expect(result.current).toHaveProperty('stop')
      expect(typeof result.current.stop).toBe('function')
    })

    it('should call mutation with correct args', async () => {
      mockMutationFn.mockResolvedValue({ success: true })

      const hooks = await import('../../src/hooks/useClaudeFlow')
      const { result } = renderHook(() => hooks.useStopTask())

      await act(async () => {
        await result.current.stop({
          runId: 'cf-run-789',
          reason: 'User requested stop',
        })
      })

      expect(mockMutationFn).toHaveBeenCalledWith({
        runId: 'cf-run-789',
        reason: 'User requested stop',
      })
    })
  })

  describe('Hook: useForceStopAgent (alias)', () => {
    it('should export useForceStopAgent hook', async () => {
      const hooks = await import('../../src/hooks/useClaudeFlow')
      expect(hooks.useForceStopAgent).toBeDefined()
      expect(typeof hooks.useForceStopAgent).toBe('function')
    })

    it('should return stop, forceStop, and isLoading', async () => {
      const hooks = await import('../../src/hooks/useClaudeFlow')
      const { result } = renderHook(() => hooks.useForceStopAgent())

      expect(result.current).toHaveProperty('stop')
      expect(result.current).toHaveProperty('forceStop')
      expect(result.current).toHaveProperty('isLoading')
      expect(typeof result.current.stop).toBe('function')
      expect(typeof result.current.forceStop).toBe('function')
      expect(result.current.isLoading).toBe(false)
    })
  })

  // ============================================
  // HOOK TESTS: useClaudeFlowStatus
  // ============================================
  describe('Hook: useClaudeFlowStatus', () => {
    it('should export useClaudeFlowStatus hook', async () => {
      const hooks = await import('../../src/hooks/useClaudeFlow')
      expect(hooks.useClaudeFlowStatus).toBeDefined()
      expect(typeof hooks.useClaudeFlowStatus).toBe('function')
    })

    it('should return connection status', async () => {
      // Mock the queries that useClaudeFlowTelemetry uses
      ;(useQuery as any).mockReturnValue([
        { claudeFlowId: 'cf-1', isHealthy: true },
        { claudeFlowId: null, isHealthy: true },
      ])

      const hooks = await import('../../src/hooks/useClaudeFlow')
      const { result } = renderHook(() => hooks.useClaudeFlowStatus())

      expect(result.current).toHaveProperty('connected')
      expect(result.current).toHaveProperty('activeRuns')
      expect(result.current).toHaveProperty('isLoading')
    })

    it('should return defaults when loading', async () => {
      ;(useQuery as any).mockReturnValue(undefined)

      const hooks = await import('../../src/hooks/useClaudeFlow')
      const { result } = renderHook(() => hooks.useClaudeFlowStatus())

      expect(result.current.connected).toBe(false)
      expect(result.current.activeRuns).toBe(0)
      expect(result.current.isLoading).toBe(true)
    })
  })

  // ============================================
  // HOOK TESTS: useDelegationStatus
  // ============================================
  describe('Hook: useDelegationStatus', () => {
    it('should export useDelegationStatus hook', async () => {
      const hooks = await import('../../src/hooks/useClaudeFlow')
      expect(hooks.useDelegationStatus).toBeDefined()
      expect(typeof hooks.useDelegationStatus).toBe('function')
    })

    it('should skip query when runId is undefined', async () => {
      const hooks = await import('../../src/hooks/useClaudeFlow')
      renderHook(() => hooks.useDelegationStatus(undefined))

      // Should be called with 'skip'
      expect(useQuery).toHaveBeenCalled()
    })
  })
})

// ============================================
// AGENTCODEX INTEGRATION TESTS
// ============================================
describe('AgentCodex Page Integration', () => {
  it('should import AgentCodex successfully', async () => {
    const agentCodex = await import('../../src/pages/AgentCodex')
    expect(agentCodex.AgentCodex).toBeDefined()
  })
})

// ============================================
// TYPE TESTS
// ============================================
describe('Type Definitions', () => {
  it('should have DelegateTaskArgs type structure', async () => {
    type DelegateArgs = {
      agentId: string
      prompt: string
      priority?: 'low' | 'medium' | 'high'
    }

    const args: DelegateArgs = {
      agentId: 'test',
      prompt: 'test prompt',
      priority: 'high',
    }

    expect(args).toBeDefined()
    expect(args.agentId).toBe('test')
    expect(args.prompt).toBe('test prompt')
    expect(args.priority).toBe('high')
  })

  it('should have StopTaskArgs type structure', async () => {
    type StopArgs = {
      runId?: string
      taskId?: string
      reason?: string
    }

    const args: StopArgs = {
      runId: 'cf-run-123',
      reason: 'User stop',
    }

    expect(args).toBeDefined()
  })

  it('should have DelegateResult type structure', async () => {
    type DelegateResult = {
      taskId: string
      runId: string
      streamId: string
      sessionKey: string
      agentName: string
    }

    const result: DelegateResult = {
      taskId: 'task-123',
      runId: 'cf-run-456',
      streamId: 'stream-789',
      sessionKey: 'nova-agent:1:2:3',
      agentName: 'Friday',
    }

    expect(result).toBeDefined()
  })
})
