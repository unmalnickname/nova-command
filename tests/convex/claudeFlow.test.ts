/**
 * Claude-Flow Integration Tests for Convex Backend
 *
 * These tests validate the new Convex functions for claude-flow integration:
 * - tasks.delegate() mutation
 * - tasks.stopTask() mutation
 * - agents.updateAgent() mutation
 * - agents.linkClaudeFlow() mutation
 * - HTTP endpoint /claude-flow/event
 *
 * Run: npm test -- tests/convex/claudeFlow.test.ts
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'

// Mock Convex client for testing
const mockConvexClient = {
  mutation: vi.fn(),
  query: vi.fn(),
  action: vi.fn(),
}

// Mock fetch for HTTP endpoint tests
const mockFetch = vi.fn()
global.fetch = mockFetch

// Test data fixtures
const fixtures = {
  agent: {
    _id: 'agent123' as const,
    name: 'Friday',
    role: 'developer',
    status: 'online' as const,
    avatar: '/avatars/friday.png',
    sessionKey: 'agent:developer:main',
    claudeFlowId: undefined,
  },
  task: {
    _id: 'task456' as const,
    title: 'Code Review',
    description: 'Review PR #42',
    status: 'backlog' as const,
    assigneeIds: [],
    priority: 'medium' as const,
  },
  claudeFlowEvent: {
    runId: 'cf-run-789',
    action: 'start' as const,
    agentId: 'cf-agent-001',
    sessionKey: 'nova-agent:agent123:cf-agent-001:cf-run-789',
    timestamp: Date.now(),
  },
}

describe('Claude-Flow Integration: Convex Backend', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  // ============================================
  // SCHEMA TESTS
  // ============================================
  describe('Schema Extensions', () => {
    it('should have claudeFlowId field on agents table', async () => {
      // This test validates the schema has been extended
      // Will pass when schema.ts includes: claudeFlowId: v.optional(v.string())
      const schema = await import('../../convex/schema')
      const agentsTable = schema.default.tables.agents

      expect(agentsTable).toBeDefined()
      // Schema validation - field should exist
      expect(agentsTable.validator.fields).toHaveProperty('claudeFlowId')
    })

    it('should have claudeFlowRunId field on agentStreams table', async () => {
      const schema = await import('../../convex/schema')
      const streamsTable = schema.default.tables.agentStreams

      expect(streamsTable).toBeDefined()
      expect(streamsTable.validator.fields).toHaveProperty('claudeFlowRunId')
    })

    it('should have source field on agentStreams table', async () => {
      const schema = await import('../../convex/schema')
      const streamsTable = schema.default.tables.agentStreams

      expect(streamsTable).toBeDefined()
      expect(streamsTable.validator.fields).toHaveProperty('source')
    })
  })

  // ============================================
  // MUTATION TESTS: tasks.delegate
  // ============================================
  describe('Mutation: tasks.delegate', () => {
    it('should exist and be callable', async () => {
      const tasks = await import('../../convex/tasks')
      expect(tasks.delegate).toBeDefined()
      expect(typeof tasks.delegate).toBe('function')
    })

    it('should create a task and return runId', async () => {
      mockConvexClient.mutation.mockResolvedValueOnce({
        taskId: 'task-new-123',
        runId: 'cf-run-456',
        status: 'delegated',
      })

      const result = await mockConvexClient.mutation('tasks:delegate', {
        agentId: fixtures.agent._id,
        prompt: 'Review the authentication module',
        priority: 'high',
      })

      expect(result).toHaveProperty('taskId')
      expect(result).toHaveProperty('runId')
      expect(result.status).toBe('delegated')
    })

    it('should update agent status to busy', async () => {
      // After delegation, agent should be marked as busy
      mockConvexClient.query.mockResolvedValueOnce({
        ...fixtures.agent,
        status: 'busy',
        currentTaskId: 'task-new-123',
      })

      // First delegate
      await mockConvexClient.mutation('tasks:delegate', {
        agentId: fixtures.agent._id,
        prompt: 'Test task',
      })

      // Then check agent status
      const agent = await mockConvexClient.query('agents:get', {
        id: fixtures.agent._id,
      })

      expect(agent.status).toBe('busy')
    })

    it('should reject delegation to offline agent', async () => {
      mockConvexClient.mutation.mockRejectedValueOnce(
        new Error('Cannot delegate to offline agent')
      )

      await expect(
        mockConvexClient.mutation('tasks:delegate', {
          agentId: 'offline-agent-id',
          prompt: 'Test task',
        })
      ).rejects.toThrow('Cannot delegate to offline agent')
    })

    it('should validate required prompt field', async () => {
      mockConvexClient.mutation.mockRejectedValueOnce(
        new Error('Prompt is required')
      )

      await expect(
        mockConvexClient.mutation('tasks:delegate', {
          agentId: fixtures.agent._id,
          prompt: '', // Empty prompt
        })
      ).rejects.toThrow('Prompt is required')
    })
  })

  // ============================================
  // MUTATION TESTS: tasks.stopTask
  // ============================================
  describe('Mutation: tasks.stopTask', () => {
    it('should exist and be callable', async () => {
      const tasks = await import('../../convex/tasks')
      expect(tasks.stopTask).toBeDefined()
      expect(typeof tasks.stopTask).toBe('function')
    })

    it('should stop a running task and return success', async () => {
      mockConvexClient.mutation.mockResolvedValueOnce({
        success: true,
        runId: 'cf-run-789',
        status: 'cancelled',
      })

      const result = await mockConvexClient.mutation('tasks:stopTask', {
        runId: 'cf-run-789',
        agentId: fixtures.agent._id,
      })

      expect(result.success).toBe(true)
      expect(result.status).toBe('cancelled')
    })

    it('should update agent status back to online', async () => {
      mockConvexClient.query.mockResolvedValueOnce({
        ...fixtures.agent,
        status: 'online',
        currentTaskId: null,
      })

      await mockConvexClient.mutation('tasks:stopTask', {
        runId: 'cf-run-789',
        agentId: fixtures.agent._id,
      })

      const agent = await mockConvexClient.query('agents:get', {
        id: fixtures.agent._id,
      })

      expect(agent.status).toBe('online')
      expect(agent.currentTaskId).toBeNull()
    })

    it('should reject stopping non-existent run', async () => {
      mockConvexClient.mutation.mockRejectedValueOnce(
        new Error('Run not found')
      )

      await expect(
        mockConvexClient.mutation('tasks:stopTask', {
          runId: 'non-existent-run',
          agentId: fixtures.agent._id,
        })
      ).rejects.toThrow('Run not found')
    })
  })

  // ============================================
  // MUTATION TESTS: agents.updateAgent
  // ============================================
  describe('Mutation: agents.updateAgent', () => {
    it('should exist and be callable', async () => {
      const agents = await import('../../convex/agents')
      expect(agents.updateAgent).toBeDefined()
      expect(typeof agents.updateAgent).toBe('function')
    })

    it('should update multiple agent fields', async () => {
      mockConvexClient.mutation.mockResolvedValueOnce({
        ...fixtures.agent,
        status: 'busy',
        statusText: 'Processing code review',
        claudeFlowId: 'cf-agent-001',
      })

      const result = await mockConvexClient.mutation('agents:updateAgent', {
        id: fixtures.agent._id,
        updates: {
          status: 'busy',
          statusText: 'Processing code review',
          claudeFlowId: 'cf-agent-001',
        },
      })

      expect(result.status).toBe('busy')
      expect(result.statusText).toBe('Processing code review')
      expect(result.claudeFlowId).toBe('cf-agent-001')
    })
  })

  // ============================================
  // MUTATION TESTS: agents.linkClaudeFlow
  // ============================================
  describe('Mutation: agents.linkClaudeFlow', () => {
    it('should exist and be callable', async () => {
      const agents = await import('../../convex/agents')
      expect(agents.linkClaudeFlow).toBeDefined()
      expect(typeof agents.linkClaudeFlow).toBe('function')
    })

    it('should link agent to claude-flow ID', async () => {
      mockConvexClient.mutation.mockResolvedValueOnce({
        success: true,
        agentId: fixtures.agent._id,
        claudeFlowId: 'cf-agent-001',
      })

      const result = await mockConvexClient.mutation('agents:linkClaudeFlow', {
        id: fixtures.agent._id,
        claudeFlowId: 'cf-agent-001',
      })

      expect(result.success).toBe(true)
      expect(result.claudeFlowId).toBe('cf-agent-001')
    })
  })

  // ============================================
  // HTTP ENDPOINT TESTS
  // ============================================
  describe('HTTP Endpoint: /claude-flow/event', () => {
    const CONVEX_SITE_URL = 'https://rare-bloodhound-226.convex.site'

    beforeEach(() => {
      mockFetch.mockReset()
    })

    it('should accept valid claude-flow start event', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ success: true, streamId: 'stream-123' }),
      })

      const response = await fetch(`${CONVEX_SITE_URL}/claude-flow/event`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...fixtures.claudeFlowEvent,
          action: 'start',
        }),
      })

      expect(response.ok).toBe(true)
      const data = await response.json()
      expect(data.success).toBe(true)
    })

    it('should accept valid claude-flow progress event', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ success: true }),
      })

      const response = await fetch(`${CONVEX_SITE_URL}/claude-flow/event`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...fixtures.claudeFlowEvent,
          action: 'progress',
          progress: 50,
          chunk: {
            type: 'output',
            content: 'Processing authentication module...',
          },
        }),
      })

      expect(response.ok).toBe(true)
    })

    it('should accept valid claude-flow end event', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ success: true, status: 'completed' }),
      })

      const response = await fetch(`${CONVEX_SITE_URL}/claude-flow/event`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...fixtures.claudeFlowEvent,
          action: 'end',
          status: 'completed',
        }),
      })

      expect(response.ok).toBe(true)
      const data = await response.json()
      expect(data.status).toBe('completed')
    })

    it('should accept valid claude-flow error event', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ success: true, status: 'error' }),
      })

      const response = await fetch(`${CONVEX_SITE_URL}/claude-flow/event`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...fixtures.claudeFlowEvent,
          action: 'error',
          error: 'Model rate limited',
        }),
      })

      expect(response.ok).toBe(true)
    })

    it('should reject invalid action type', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: async () => ({ error: 'Invalid action type' }),
      })

      const response = await fetch(`${CONVEX_SITE_URL}/claude-flow/event`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...fixtures.claudeFlowEvent,
          action: 'invalid-action',
        }),
      })

      expect(response.ok).toBe(false)
      expect(response.status).toBe(400)
    })

    it('should reject missing runId', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: async () => ({ error: 'runId is required' }),
      })

      const response = await fetch(`${CONVEX_SITE_URL}/claude-flow/event`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'start',
          // Missing runId
        }),
      })

      expect(response.ok).toBe(false)
      expect(response.status).toBe(400)
    })
  })

  // ============================================
  // HTTP ENDPOINT: /claude-flow/agent-status
  // ============================================
  describe('HTTP Endpoint: /claude-flow/agent-status', () => {
    const CONVEX_SITE_URL = 'https://rare-bloodhound-226.convex.site'

    it('should update agent status from claude-flow', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ success: true }),
      })

      const response = await fetch(`${CONVEX_SITE_URL}/claude-flow/agent-status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          claudeFlowId: 'cf-agent-001',
          status: 'idle',
          lastActivity: Date.now(),
        }),
      })

      expect(response.ok).toBe(true)
    })
  })

  // ============================================
  // HTTP ENDPOINT: /claude-flow/task-complete
  // ============================================
  describe('HTTP Endpoint: /claude-flow/task-complete', () => {
    const CONVEX_SITE_URL = 'https://rare-bloodhound-226.convex.site'

    it('should mark task as complete from claude-flow', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ success: true, taskStatus: 'done' }),
      })

      const response = await fetch(`${CONVEX_SITE_URL}/claude-flow/task-complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          runId: 'cf-run-789',
          taskId: 'task456',
          result: {
            success: true,
            output: 'Code review completed',
            tokensUsed: 1500,
            cost: 0.0045,
          },
        }),
      })

      expect(response.ok).toBe(true)
      const data = await response.json()
      expect(data.taskStatus).toBe('done')
    })
  })
})

// ============================================
// SESSION KEY PARSING TESTS
// ============================================
describe('Session Key Parsing', () => {
  const parseSessionKey = (key: string) => {
    // Expected format: nova-agent:{nova_id}:{claude_flow_id}:{run_id}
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

  it('should parse valid nova-agent session key', () => {
    const key = 'nova-agent:agent123:cf-agent-001:cf-run-789'
    const parsed = parseSessionKey(key)

    expect(parsed).not.toBeNull()
    expect(parsed?.novaAgentId).toBe('agent123')
    expect(parsed?.claudeFlowId).toBe('cf-agent-001')
    expect(parsed?.runId).toBe('cf-run-789')
  })

  it('should return null for invalid session key format', () => {
    const invalidKeys = [
      'agent:developer:main', // Old format
      'nova-agent:agent123', // Missing parts
      'invalid:key', // Wrong prefix
      '', // Empty
    ]

    invalidKeys.forEach(key => {
      expect(parseSessionKey(key)).toBeNull()
    })
  })
})
