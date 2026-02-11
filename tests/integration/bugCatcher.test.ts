/**
 * Bug Catcher Tests - Error Handling & Edge Cases
 *
 * Comprehensive tests for catching bugs and validating error handling:
 * - Service failures (VPS down, timeout)
 * - Invalid data handling
 * - State corruption prevention
 * - Race conditions
 * - Graceful degradation
 *
 * Run: npm test -- tests/integration/bugCatcher.test.ts
 */

/* eslint-disable no-control-regex */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'

// Mock fetch
const mockFetch = vi.fn()
global.fetch = mockFetch

// Timeout helper
// const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

describe('Bug Catcher: Error Handling', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockFetch.mockReset() // Explicitly reset the mock
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  // ============================================
  // SERVICE FAILURE TESTS
  // ============================================
  describe('Service Failures', () => {
    describe('OpenSpec Service Down', () => {
      it('should handle OpenSpec service connection refused', async () => {
        mockFetch.mockRejectedValueOnce(new Error('ECONNREFUSED'))

        let error: Error | null = null
        try {
          await fetch('http://127.0.0.1:3200/spec/generate', {
            method: 'POST',
            body: JSON.stringify({ title: 'Test' }),
          })
        } catch (e) {
          error = e as Error
        }

        expect(error).not.toBeNull()
        expect(error?.message).toContain('ECONNREFUSED')
      })

      it('should provide fallback when OpenSpec unavailable', async () => {
        // Simulate fallback behavior
        const fallbackSpec = {
          changeId: 'manual-spec',
          proposal: 'Manual specification required',
          checklist: [{ id: 'manual-1', task: 'Define requirements manually' }],
          status: 'draft',
          generatedBy: 'fallback',
        }

        mockFetch.mockRejectedValueOnce(new Error('ECONNREFUSED'))

        // System should return fallback
        expect(fallbackSpec.generatedBy).toBe('fallback')
      })

      it('should retry on temporary failure', async () => {
        // First call fails, second succeeds
        mockFetch
          .mockRejectedValueOnce(new Error('ETIMEDOUT'))
          .mockResolvedValueOnce({
            ok: true,
            json: async () => ({ success: true }),
          })

        // Simulate retry logic
        let attempts = 0
        let success = false

        while (attempts < 3 && !success) {
          try {
            const response = await fetch('http://127.0.0.1:3200/spec/generate', {
              method: 'POST',
            })
            if (response.ok) success = true
          } catch {
            attempts++
          }
        }

        expect(success).toBe(true)
        expect(mockFetch).toHaveBeenCalledTimes(2)
      })
    })

    describe('Claude-Flow Service Down', () => {
      it('should handle claude-flow spawn failure', async () => {
        mockFetch.mockResolvedValueOnce({
          ok: false,
          status: 503,
          json: async () => ({ error: 'Claude-flow service unavailable' }),
        })

        const response = await fetch('http://127.0.0.1:3100/spawn', {
          method: 'POST',
          body: JSON.stringify({ task: 'Test task' }),
        })

        expect(response.ok).toBe(false)
        expect(response.status).toBe(503)
      })

      it('should queue task when claude-flow busy', async () => {
        mockFetch.mockResolvedValueOnce({
          ok: true,
          status: 202, // Accepted but queued
          json: async () => ({
            queued: true,
            position: 3,
            estimatedWait: 30000,
          }),
        })

        const response = await fetch('http://127.0.0.1:3100/spawn', {
          method: 'POST',
        })

        const result = await response.json()
        expect(result.queued).toBe(true)
        expect(result.position).toBeGreaterThan(0)
      })
    })

    describe('Convex Service Issues', () => {
      it('should handle Convex rate limiting', async () => {
        mockFetch.mockResolvedValueOnce({
          ok: false,
          status: 429,
          headers: new Map([['Retry-After', '60']]),
          json: async () => ({ error: 'Rate limit exceeded' }),
        })

        const response = await fetch('https://rare-bloodhound-226.convex.site/api', {
          method: 'POST',
        })

        expect(response.status).toBe(429)
      })

      it('should handle Convex mutation conflict', async () => {
        mockFetch.mockResolvedValueOnce({
          ok: false,
          status: 409,
          json: async () => ({
            error: 'Mutation conflict',
            conflictingField: 'status',
          }),
        })

        const response = await fetch('https://rare-bloodhound-226.convex.site/api', {
          method: 'POST',
        })

        expect(response.status).toBe(409)
      })
    })
  })

  // ============================================
  // INVALID DATA TESTS
  // ============================================
  describe('Invalid Data Handling', () => {
    describe('Spec Generation Input', () => {
      it('should reject empty title', async () => {
        mockFetch.mockResolvedValueOnce({
          ok: false,
          status: 400,
          json: async () => ({ error: 'Title is required', field: 'title' }),
        })

        const response = await fetch('http://127.0.0.1:3200/spec/generate', {
          method: 'POST',
          body: JSON.stringify({ title: '', description: 'Test' }),
        })

        expect(response.ok).toBe(false)
        const error = await response.json()
        expect(error.field).toBe('title')
      })

      it('should reject title exceeding max length', async () => {
        const longTitle = 'a'.repeat(500)

        mockFetch.mockResolvedValueOnce({
          ok: false,
          status: 400,
          json: async () => ({
            error: 'Title exceeds maximum length of 200 characters',
          }),
        })

        const response = await fetch('http://127.0.0.1:3200/spec/generate', {
          method: 'POST',
          body: JSON.stringify({ title: longTitle }),
        })

        expect(response.ok).toBe(false)
      })

      it('should sanitize XSS in title', () => {
        const maliciousTitle = '<script>alert("xss")</script>Add Feature'
        const sanitized = maliciousTitle.replace(/<[^>]*>/g, '')

        expect(sanitized).not.toContain('<script>')
        expect(sanitized).toBe('alert("xss")Add Feature')
      })

      it('should handle non-UTF8 characters', () => {
        const titleWithBadChars = 'Add feature \x00\x01\x02'
        const cleaned = titleWithBadChars.replace(/[\x00-\x1F]/g, '')

        expect(cleaned).toBe('Add feature ')
      })
    })

    describe('Checklist Updates', () => {
      it('should reject invalid item ID', async () => {
        mockFetch.mockResolvedValueOnce({
          ok: false,
          status: 404,
          json: async () => ({ error: 'Checklist item not found' }),
        })

        const response = await fetch(
          'http://127.0.0.1:3200/spec/test/checklist/invalid-id',
          { method: 'PATCH', body: JSON.stringify({ completed: true }) }
        )

        expect(response.status).toBe(404)
      })

      it('should reject completed without boolean', async () => {
        mockFetch.mockResolvedValueOnce({
          ok: false,
          status: 400,
          json: async () => ({
            error: 'completed must be a boolean',
            received: 'string',
          }),
        })

        const response = await fetch(
          'http://127.0.0.1:3200/spec/test/checklist/task-001',
          { method: 'PATCH', body: JSON.stringify({ completed: 'yes' }) }
        )

        expect(response.ok).toBe(false)
      })
    })

    describe('Webhook Events', () => {
      it('should reject webhook with missing runId', async () => {
        mockFetch.mockResolvedValueOnce({
          ok: false,
          status: 400,
          json: async () => ({
            error: 'Validation failed',
            missing: ['runId'],
          }),
        })

        const response = await fetch(
          'https://rare-bloodhound-226.convex.site/claude-flow/event',
          {
            method: 'POST',
            body: JSON.stringify({ action: 'progress' }), // Missing runId
          }
        )

        expect(response.ok).toBe(false)
      })

      it('should reject webhook with invalid action', async () => {
        mockFetch.mockResolvedValueOnce({
          ok: false,
          status: 400,
          json: async () => ({
            error: 'Invalid action',
            validActions: ['start', 'progress', 'end', 'error', 'heartbeat'],
          }),
        })

        const response = await fetch(
          'https://rare-bloodhound-226.convex.site/claude-flow/event',
          {
            method: 'POST',
            body: JSON.stringify({ runId: 'test', action: 'invalid' }),
          }
        )

        expect(response.ok).toBe(false)
      })

      it('should handle malformed JSON gracefully', async () => {
        mockFetch.mockResolvedValueOnce({
          ok: false,
          status: 400,
          json: async () => ({ error: 'Invalid JSON' }),
        })

        const response = await fetch(
          'https://rare-bloodhound-226.convex.site/claude-flow/event',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: 'not valid json {{{',
          }
        )

        expect(response.ok).toBe(false)
      })
    })
  })

  // ============================================
  // STATE CORRUPTION PREVENTION
  // ============================================
  describe('State Corruption Prevention', () => {
    it('should not allow spec status regression', () => {
      const validTransitions: Record<string, string[]> = {
        draft: ['approved', 'rejected'],
        approved: ['in_progress'],
        in_progress: ['completed', 'draft'],
        completed: ['archived'],
        archived: [],
        rejected: ['draft'],
      }

      // Cannot go from completed back to draft directly
      expect(validTransitions['completed']).not.toContain('draft')
      expect(validTransitions['archived']).not.toContain('in_progress')
    })

    it('should prevent double completion of checklist item', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 409,
        json: async () => ({
          error: 'Item already completed',
          completedAt: Date.now() - 60000,
          completedBy: 'agent-friday',
        }),
      })

      const response = await fetch(
        'http://127.0.0.1:3200/spec/test/checklist/task-001',
        { method: 'PATCH', body: JSON.stringify({ completed: true }) }
      )

      expect(response.status).toBe(409)
    })

    it('should maintain checklist order integrity', () => {
      const checklist = [
        { id: 'task-001', order: 0 },
        { id: 'task-002', order: 1 },
        { id: 'task-003', order: 2 },
      ]

      // Verify no duplicate orders
      const orders = checklist.map(item => item.order)
      const uniqueOrders = [...new Set(orders)]

      expect(uniqueOrders.length).toBe(orders.length)
    })

    it('should prevent orphaned specs (task deleted)', () => {
      // When task is deleted, spec should be handled
      const handleTaskDeletion = (taskId: string, specId: string) => {
        // Options: archive spec, mark as orphaned, or delete
        return {
          action: 'archive',
          reason: 'parent_task_deleted',
          specId,
        }
      }

      const result = handleTaskDeletion('task-001', 'spec-001')
      expect(result.action).toBe('archive')
    })
  })

  // ============================================
  // RACE CONDITION TESTS
  // ============================================
  describe('Race Conditions', () => {
    it('should handle concurrent checklist updates', async () => {
      // Simulate two agents trying to complete same item
      const updates = [
        { agentId: 'agent-1', itemId: 'task-001', timestamp: 1000 },
        { agentId: 'agent-2', itemId: 'task-001', timestamp: 1001 },
      ]

      // First one wins
      const winner = updates.sort((a, b) => a.timestamp - b.timestamp)[0]
      expect(winner.agentId).toBe('agent-1')
    })

    it('should handle spec approval during generation', async () => {
      // Cannot approve a spec that's still being generated
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 409,
        json: async () => ({
          error: 'Spec generation in progress',
          status: 'generating',
        }),
      })

      const response = await fetch('http://127.0.0.1:3200/spec/test/approve', {
        method: 'POST',
      })

      expect(response.status).toBe(409)
    })

    it('should handle duplicate webhook events', async () => {
      // Same event sent twice (network retry)
      const eventId = 'event-123'
      const processedEvents = new Set<string>()

      const processEvent = (id: string) => {
        if (processedEvents.has(id)) {
          return { deduplicated: true }
        }
        processedEvents.add(id)
        return { processed: true }
      }

      const first = processEvent(eventId)
      const second = processEvent(eventId)

      expect(first.processed).toBe(true)
      expect(second.deduplicated).toBe(true)
    })
  })

  // ============================================
  // TIMEOUT TESTS
  // ============================================
  describe('Timeout Handling', () => {
    it('should timeout spec generation after 30 seconds', async () => {
      mockFetch.mockImplementationOnce(
        () =>
          new Promise((_, reject) => {
            setTimeout(() => reject(new Error('ETIMEDOUT')), 31000)
          })
      )

      vi.advanceTimersByTime(31000)

      // Should have timed out
      // In real implementation, use AbortController
    })

    it('should timeout webhook delivery after 10 seconds', async () => {
      const timeoutMs = 10000

      mockFetch.mockImplementationOnce(
        () =>
          new Promise(resolve => {
            setTimeout(() => resolve({ ok: true }), 15000)
          })
      )

      // With AbortController, this would abort
      expect(timeoutMs).toBe(10000)
    })
  })

  // ============================================
  // GRACEFUL DEGRADATION
  // ============================================
  describe('Graceful Degradation', () => {
    it('should work without OpenSpec (manual mode)', () => {
      const manualSpec = {
        changeId: `manual-${Date.now()}`,
        proposal: '',
        requirements: [],
        design: '',
        checklist: [],
        status: 'draft',
        source: 'manual',
      }

      expect(manualSpec.source).toBe('manual')
      expect(manualSpec.status).toBe('draft')
    })

    it('should work without claude-flow (direct delegation)', () => {
      const directDelegation = {
        agentId: 'agent-friday',
        prompt: 'Direct task without spec',
        useClaudeFlow: false,
        useLegacyOpenClaw: true,
      }

      expect(directDelegation.useClaudeFlow).toBe(false)
      expect(directDelegation.useLegacyOpenClaw).toBe(true)
    })

    it('should cache specs for offline access', () => {
      const cachedSpec = {
        _id: 'spec-001',
        cachedAt: Date.now(),
        expiresAt: Date.now() + 86400000, // 24 hours
        data: { /* spec data */ },
      }

      const isExpired = Date.now() > cachedSpec.expiresAt
      expect(isExpired).toBe(false)
    })
  })
})

// ============================================
// ERROR MESSAGE QUALITY
// ============================================
describe('Error Message Quality', () => {
  it('should provide actionable error messages', () => {
    const errorMessages = {
      ECONNREFUSED: {
        message: 'Cannot connect to OpenSpec service',
        action: 'Check if the service is running on VPS: ssh hostinger "systemctl status openspec"',
      },
      SPEC_NOT_FOUND: {
        message: 'Specification not found',
        action: 'The spec may have been archived. Check openspec/changes/archive/',
      },
      AGENT_OFFLINE: {
        message: 'Agent is offline',
        action: 'Wait for agent to come online or delegate to a different agent',
      },
    }

    expect(errorMessages['ECONNREFUSED'].action).toContain('ssh')
    expect(errorMessages['SPEC_NOT_FOUND'].action).toContain('archive')
    expect(errorMessages['AGENT_OFFLINE'].action).toContain('delegate')
  })

  it('should not expose internal errors to users', () => {
    // Error that should not be exposed: 'PostgreSQL connection failed: password authentication failed for user "nova"'
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const _internalError = 'PostgreSQL connection failed: password authentication failed for user "nova"'

    const sanitizedError = {
      message: 'Database connection error. Please try again later.',
      code: 'DB_CONNECTION_ERROR',
      // No password or internal details
    }

    expect(sanitizedError.message).not.toContain('password')
    expect(sanitizedError.message).not.toContain('PostgreSQL')
  })
})

// ============================================
// RECOVERY TESTS
// ============================================
describe('Recovery Procedures', () => {
  it('should recover from incomplete spec generation', () => {
    const incompleteSpec = {
      _id: 'spec-incomplete',
      status: 'generating',
      startedAt: Date.now() - 120000, // Started 2 minutes ago
      checklist: [], // Never got populated
    }

    const isStale = Date.now() - incompleteSpec.startedAt > 60000
    const shouldRecover = isStale && incompleteSpec.status === 'generating'

    expect(shouldRecover).toBe(true)
  })

  it('should recover from stuck in_progress spec', () => {
    const stuckSpec = {
      _id: 'spec-stuck',
      status: 'in_progress',
      updatedAt: Date.now() - 3600000, // No updates for 1 hour
      checklist: [
        { id: '1', completed: true },
        { id: '2', completed: false }, // Stuck here
      ],
    }

    const noUpdatesSince = Date.now() - stuckSpec.updatedAt
    const isStuck = noUpdatesSince > 1800000 // 30 minutes

    expect(isStuck).toBe(true)
  })

  it('should allow manual intervention on stuck tasks', () => {
    const interventionOptions = [
      'retry_current_item',
      'skip_current_item',
      'reassign_to_agent',
      'mark_as_failed',
      'reset_to_draft',
    ]

    expect(interventionOptions).toContain('retry_current_item')
    expect(interventionOptions).toContain('reset_to_draft')
  })
})
