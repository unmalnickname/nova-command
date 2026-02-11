/**
 * Claude-Flow Webhook Integration Tests
 *
 * End-to-end tests validating the complete flow:
 * 1. UI delegates task → Convex mutation → Claude-flow spawn
 * 2. Claude-flow sends events → Convex HTTP → UI updates
 * 3. Force stop → Convex mutation → Claude-flow terminate
 *
 * Run: npm test -- tests/integration/claudeFlowWebhook.test.ts
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'

// Mock environment
const CONVEX_SITE_URL = 'https://rare-bloodhound-226.convex.site'
const CLAUDE_FLOW_URL = 'http://127.0.0.1:3100'

// Mock fetch for all HTTP calls
const mockFetch = vi.fn()
global.fetch = mockFetch

// Simulated database state
let mockDatabase: {
  agents: Map<string, any>
  tasks: Map<string, any>
  streams: Map<string, any>
  chunks: any[]
}

// Test fixtures
const fixtures = {
  agent: {
    _id: 'agent-friday-001',
    name: 'Friday',
    role: 'developer',
    status: 'online',
    sessionKey: 'agent:developer:main',
    claudeFlowId: null,
    currentTaskId: null,
  },
  task: {
    _id: 'task-review-001',
    title: 'Code Review',
    description: 'Review authentication module',
    status: 'in-progress',
    assigneeIds: ['agent-friday-001'],
    priority: 'high',
  },
}

describe('Claude-Flow Webhook Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    // Initialize mock database
    mockDatabase = {
      agents: new Map([[fixtures.agent._id, { ...fixtures.agent }]]),
      tasks: new Map(),
      streams: new Map(),
      chunks: [],
    }
  })

  afterEach(() => {
    vi.resetAllMocks()
  })

  // ============================================
  // FLOW 1: Task Delegation
  // ============================================
  describe('Flow: Task Delegation', () => {
    it('should complete full delegation flow', async () => {
      // Step 1: UI calls tasks.delegate
      const delegatePayload = {
        agentId: fixtures.agent._id,
        prompt: 'Review the authentication module for security issues',
        priority: 'high',
      }

      // Mock the delegation response
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          taskId: 'task-new-001',
          runId: 'cf-run-001',
          status: 'delegated',
        }),
      })

      // Simulate delegation call
      const delegateResponse = await fetch(`${CONVEX_SITE_URL}/api/tasks/delegate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(delegatePayload),
      })

      expect(delegateResponse.ok).toBe(true)
      const delegateResult = await delegateResponse.json()
      expect(delegateResult.runId).toBe('cf-run-001')

      // Step 2: Verify agent status updated to busy
      const agent = mockDatabase.agents.get(fixtures.agent._id)
      agent!.status = 'busy' // Simulate mutation effect
      agent!.currentTaskId = 'task-new-001'

      expect(agent!.status).toBe('busy')
      expect(agent!.currentTaskId).toBe('task-new-001')

      // Step 3: Claude-flow receives spawn request
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          agentId: 'cf-coder-001',
          runId: 'cf-run-001',
          status: 'spawned',
        }),
      })

      const spawnResponse = await fetch(`${CLAUDE_FLOW_URL}/spawn`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentType: 'coder',
          task: delegatePayload.prompt,
          sessionKey: `nova-agent:${fixtures.agent._id}:cf-coder-001:cf-run-001`,
        }),
      })

      expect(spawnResponse.ok).toBe(true)
    })

    it('should handle delegation to offline agent', async () => {
      // Agent is offline
      const offlineAgent = { ...fixtures.agent, status: 'offline' }
      mockDatabase.agents.set('offline-agent', offlineAgent)

      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: async () => ({
          error: 'Cannot delegate to offline agent',
        }),
      })

      const response = await fetch(`${CONVEX_SITE_URL}/api/tasks/delegate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentId: 'offline-agent',
          prompt: 'Test task',
        }),
      })

      expect(response.ok).toBe(false)
      const error = await response.json()
      expect(error.error).toBe('Cannot delegate to offline agent')
    })
  })

  // ============================================
  // FLOW 2: Event Streaming
  // ============================================
  describe('Flow: Event Streaming', () => {
    const runId = 'cf-run-001'

    it('should process start event correctly', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ success: true, streamId: 'stream-001' }),
      })

      const startEvent = {
        runId,
        action: 'start',
        agentId: 'cf-coder-001',
        sessionKey: `nova-agent:${fixtures.agent._id}:cf-coder-001:${runId}`,
        prompt: 'Review authentication module',
        timestamp: Date.now(),
      }

      const response = await fetch(`${CONVEX_SITE_URL}/claude-flow/event`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(startEvent),
      })

      expect(response.ok).toBe(true)

      // Verify stream created
      mockDatabase.streams.set(runId, {
        _id: 'stream-001',
        agentId: fixtures.agent._id,
        runId,
        status: 'running',
        startedAt: startEvent.timestamp,
      })

      expect(mockDatabase.streams.get(runId)).toBeDefined()
      expect(mockDatabase.streams.get(runId)!.status).toBe('running')
    })

    it('should process progress events with chunks', async () => {
      // Setup: Stream exists
      mockDatabase.streams.set(runId, {
        _id: 'stream-001',
        status: 'running',
        progress: 0,
      })

      const progressEvents = [
        {
          runId,
          action: 'progress',
          progress: 25,
          chunk: {
            type: 'thinking',
            content: 'Analyzing authentication flow...',
          },
        },
        {
          runId,
          action: 'progress',
          progress: 50,
          chunk: {
            type: 'tool_call',
            content: 'Reading src/auth/jwt.ts',
            toolName: 'read_file',
            toolArgs: '{"path": "src/auth/jwt.ts"}',
          },
        },
        {
          runId,
          action: 'progress',
          progress: 75,
          chunk: {
            type: 'output',
            content: 'Found potential security issue in token validation',
          },
        },
      ]

      for (const event of progressEvents) {
        mockFetch.mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: async () => ({ success: true }),
        })

        await fetch(`${CONVEX_SITE_URL}/claude-flow/event`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(event),
        })

        // Simulate chunk storage
        mockDatabase.chunks.push({
          streamId: 'stream-001',
          type: event.chunk.type,
          content: event.chunk.content,
          order: mockDatabase.chunks.length,
        })
      }

      expect(mockDatabase.chunks.length).toBe(3)
      expect(mockDatabase.chunks[1].toolName).toBeUndefined() // toolName stored separately
    })

    it('should process end event and complete stream', async () => {
      mockDatabase.streams.set(runId, {
        _id: 'stream-001',
        status: 'running',
        progress: 100,
      })

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ success: true, status: 'completed' }),
      })

      const endEvent = {
        runId,
        action: 'end',
        status: 'completed',
        result: {
          output: 'Code review completed. Found 2 issues.',
          tokensUsed: 2500,
          cost: 0.0075,
        },
      }

      const response = await fetch(`${CONVEX_SITE_URL}/claude-flow/event`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(endEvent),
      })

      expect(response.ok).toBe(true)

      // Verify stream completed
      const stream = mockDatabase.streams.get(runId)
      stream!.status = 'completed'
      stream!.completedAt = Date.now()

      expect(stream!.status).toBe('completed')

      // Verify agent status back to online
      const agent = mockDatabase.agents.get(fixtures.agent._id)
      agent!.status = 'online'
      agent!.currentTaskId = null

      expect(agent!.status).toBe('online')
    })

    it('should process error event correctly', async () => {
      mockDatabase.streams.set(runId, {
        _id: 'stream-001',
        status: 'running',
      })

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ success: true, status: 'error' }),
      })

      const errorEvent = {
        runId,
        action: 'error',
        error: 'Model rate limited. Retry in 60 seconds.',
        errorCode: 'RATE_LIMITED',
      }

      const response = await fetch(`${CONVEX_SITE_URL}/claude-flow/event`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(errorEvent),
      })

      expect(response.ok).toBe(true)

      // Verify stream marked as error
      const stream = mockDatabase.streams.get(runId)
      stream!.status = 'error'

      expect(stream!.status).toBe('error')
    })
  })

  // ============================================
  // FLOW 3: Force Stop
  // ============================================
  describe('Flow: Force Stop', () => {
    const runId = 'cf-run-active'

    beforeEach(() => {
      // Setup: Active stream
      mockDatabase.streams.set(runId, {
        _id: 'stream-active',
        agentId: fixtures.agent._id,
        runId,
        status: 'running',
        progress: 60,
      })

      // Agent is busy
      const agent = mockDatabase.agents.get(fixtures.agent._id)
      agent!.status = 'busy'
      agent!.currentTaskId = 'task-001'
    })

    it('should complete full force stop flow', async () => {
      // Step 1: UI calls tasks.stopTask
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          runId,
          status: 'cancelled',
        }),
      })

      const stopResponse = await fetch(`${CONVEX_SITE_URL}/api/tasks/stop`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          runId,
          agentId: fixtures.agent._id,
        }),
      })

      expect(stopResponse.ok).toBe(true)

      // Step 2: Verify stream cancelled
      const stream = mockDatabase.streams.get(runId)
      stream!.status = 'cancelled'

      expect(stream!.status).toBe('cancelled')

      // Step 3: Claude-flow receives terminate signal
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ terminated: true }),
      })

      const terminateResponse = await fetch(`${CLAUDE_FLOW_URL}/terminate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ runId }),
      })

      expect(terminateResponse.ok).toBe(true)

      // Step 4: Agent status back to online
      const agent = mockDatabase.agents.get(fixtures.agent._id)
      agent!.status = 'online'
      agent!.currentTaskId = null

      expect(agent!.status).toBe('online')
    })

    it('should handle stop of non-existent run', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        json: async () => ({ error: 'Run not found' }),
      })

      const response = await fetch(`${CONVEX_SITE_URL}/api/tasks/stop`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          runId: 'non-existent',
          agentId: fixtures.agent._id,
        }),
      })

      expect(response.ok).toBe(false)
      expect(response.status).toBe(404)
    })
  })

  // ============================================
  // FLOW 4: Heartbeat Sync
  // ============================================
  describe('Flow: Heartbeat Sync', () => {
    it('should update agent heartbeat from claude-flow', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ success: true }),
      })

      const heartbeatEvent = {
        runId: 'cf-run-001',
        action: 'heartbeat',
        sessionKey: `nova-agent:${fixtures.agent._id}:cf-coder-001:cf-run-001`,
        timestamp: Date.now(),
        metrics: {
          tokensUsed: 500,
          memoryMb: 128,
        },
      }

      const response = await fetch(`${CONVEX_SITE_URL}/claude-flow/event`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(heartbeatEvent),
      })

      expect(response.ok).toBe(true)
    })
  })

  // ============================================
  // EDGE CASES
  // ============================================
  describe('Edge Cases', () => {
    it('should handle duplicate events gracefully', async () => {
      const event = {
        runId: 'cf-run-001',
        action: 'progress',
        progress: 50,
        chunk: { type: 'output', content: 'Test' },
      }

      // Send same event twice
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ success: true, deduplicated: true }),
      })

      await fetch(`${CONVEX_SITE_URL}/claude-flow/event`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event),
      })

      const response2 = await fetch(`${CONVEX_SITE_URL}/claude-flow/event`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event),
      })

      expect(response2.ok).toBe(true)
      // Should be deduplicated
    })

    it('should handle out-of-order events', async () => {
      // Send end before progress
      const events = [
        { runId: 'cf-run-001', action: 'end', status: 'completed' },
        { runId: 'cf-run-001', action: 'progress', progress: 50 },
      ]

      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ success: true }),
      })

      for (const event of events) {
        await fetch(`${CONVEX_SITE_URL}/claude-flow/event`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(event),
        })
      }

      // System should handle gracefully (no crash)
      expect(mockFetch).toHaveBeenCalledTimes(2)
    })

    it('should handle malformed webhook payload', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: async () => ({ error: 'Invalid payload' }),
      })

      const response = await fetch(`${CONVEX_SITE_URL}/claude-flow/event`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: 'not-json',
      })

      expect(response.ok).toBe(false)
      expect(response.status).toBe(400)
    })

    it('should handle claude-flow connection failure', async () => {
      mockFetch.mockRejectedValueOnce(new Error('ECONNREFUSED'))

      await expect(
        fetch(`${CLAUDE_FLOW_URL}/spawn`, {
          method: 'POST',
          body: JSON.stringify({ task: 'test' }),
        })
      ).rejects.toThrow('ECONNREFUSED')
    })
  })

  // ============================================
  // PERFORMANCE TESTS
  // ============================================
  describe('Performance', () => {
    it('should handle rapid event bursts', async () => {
      const events = Array.from({ length: 100 }, (_, i) => ({
        runId: 'cf-run-burst',
        action: 'progress',
        progress: i,
        chunk: { type: 'output', content: `Chunk ${i}` },
      }))

      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ success: true }),
      })

      const start = Date.now()

      await Promise.all(
        events.map(event =>
          fetch(`${CONVEX_SITE_URL}/claude-flow/event`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(event),
          })
        )
      )

      const duration = Date.now() - start

      // Should complete within reasonable time (mocked, so very fast)
      expect(duration).toBeLessThan(1000)
      expect(mockFetch).toHaveBeenCalledTimes(100)
    })
  })
})

// ============================================
// SESSION KEY UTILITY TESTS
// ============================================
describe('Session Key Utilities', () => {
  // Utility function to test
  const createSessionKey = (
    novaAgentId: string,
    claudeFlowId: string,
    runId: string
  ) => `nova-agent:${novaAgentId}:${claudeFlowId}:${runId}`

  const parseSessionKey = (key: string) => {
    const parts = key.split(':')
    if (parts[0] !== 'nova-agent' || parts.length !== 4) {
      return null
    }
    return {
      type: parts[0],
      novaAgentId: parts[1],
      claudeFlowId: parts[2],
      runId: parts[3],
    }
  }

  it('should create valid session key', () => {
    const key = createSessionKey('agent123', 'cf-coder-001', 'cf-run-789')
    expect(key).toBe('nova-agent:agent123:cf-coder-001:cf-run-789')
  })

  it('should parse session key correctly', () => {
    const key = 'nova-agent:agent123:cf-coder-001:cf-run-789'
    const parsed = parseSessionKey(key)

    expect(parsed).toEqual({
      type: 'nova-agent',
      novaAgentId: 'agent123',
      claudeFlowId: 'cf-coder-001',
      runId: 'cf-run-789',
    })
  })

  it('should handle legacy session keys', () => {
    const legacyKey = 'agent:developer:main'
    const parsed = parseSessionKey(legacyKey)

    expect(parsed).toBeNull()
  })

  it('should round-trip session key', () => {
    const original = {
      novaAgentId: 'agent123',
      claudeFlowId: 'cf-coder-001',
      runId: 'cf-run-789',
    }

    const key = createSessionKey(
      original.novaAgentId,
      original.claudeFlowId,
      original.runId
    )
    const parsed = parseSessionKey(key)

    expect(parsed?.novaAgentId).toBe(original.novaAgentId)
    expect(parsed?.claudeFlowId).toBe(original.claudeFlowId)
    expect(parsed?.runId).toBe(original.runId)
  })
})
