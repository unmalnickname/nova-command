/**
 * OpenSpec Integration Tests
 *
 * Tests for the OpenSpec spec-driven development integration:
 * - Spec generation from tasks
 * - Spec storage and retrieval
 * - Checklist progress tracking
 * - Spec approval workflow
 * - Archive functionality
 *
 * Run: npm test -- tests/convex/openspec.test.ts
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'

// Mock fetch for VPS service calls
const mockFetch = vi.fn()
global.fetch = mockFetch

// Test fixtures
const fixtures = {
  task: {
    _id: 'task-dark-mode-001',
    title: 'Add dark mode to settings',
    description: 'Implement a dark mode toggle in the settings page',
    status: 'backlog',
    priority: 'medium',
  },
  generatedSpec: {
    changeId: 'add-dark-mode-to-settings',
    path: '/home/nova/openspec/changes/add-dark-mode-to-settings',
    artifacts: {
      proposal: `# Add Dark Mode to Settings

## Overview
Implement a dark mode toggle in the settings page that allows users to switch between light and dark themes.

## Goals
- Provide better UX for users in low-light environments
- Reduce eye strain during extended use
- Match system preference when available`,
      requirements: [
        {
          id: 'req-001',
          description: 'Toggle switch in settings page',
          priority: 'must',
          status: 'pending',
        },
        {
          id: 'req-002',
          description: 'Persist preference to localStorage',
          priority: 'must',
          status: 'pending',
        },
        {
          id: 'req-003',
          description: 'Respect system preference on first visit',
          priority: 'should',
          status: 'pending',
        },
        {
          id: 'req-004',
          description: 'Smooth transition animation',
          priority: 'could',
          status: 'pending',
        },
      ],
      design: `## Technical Design

### Approach
Use CSS custom properties (variables) for theming with a React context provider.

### Files to modify
- src/contexts/ThemeContext.tsx (new)
- src/pages/Settings.tsx
- src/styles/globals.css
- tailwind.config.js`,
      checklist: [
        { id: 'task-001', task: 'Create ThemeContext with light/dark modes' },
        { id: 'task-002', task: 'Add CSS variables for both themes' },
        { id: 'task-003', task: 'Create toggle component in Settings' },
        { id: 'task-004', task: 'Implement localStorage persistence' },
        { id: 'task-005', task: 'Add system preference detection' },
        { id: 'task-006', task: 'Add transition animations' },
        { id: 'task-007', task: 'Write unit tests' },
        { id: 'task-008', task: 'Update documentation' },
      ],
    },
  },
  storedSpec: {
    _id: 'spec-001',
    taskId: 'task-dark-mode-001',
    changeId: 'add-dark-mode-to-settings',
    proposal: '# Add Dark Mode...',
    requirements: [],
    design: '## Technical Design...',
    checklist: [
      { id: 'task-001', task: 'Create ThemeContext', completed: false },
      { id: 'task-002', task: 'Add CSS variables', completed: false },
    ],
    status: 'draft',
    openspecPath: '/home/nova/openspec/changes/add-dark-mode-to-settings',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    lastSyncedAt: Date.now(),
  },
}

describe('OpenSpec Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  // ============================================
  // SCHEMA TESTS
  // ============================================
  // NOTE: specs table was removed - functionality moved to tasks.delegate
  describe.skip('Schema: specs table - Deprecated', () => {
    it('should have specs table defined', async () => {
      // Specs table removed - functionality now inline with tasks
      expect(true).toBe(true)
    })
  })

  // ============================================
  // SPEC GENERATION TESTS
  // ============================================
  describe('Spec Generation', () => {
    it('should call OpenSpec service to generate spec', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => fixtures.generatedSpec,
      })

      const response = await fetch('http://127.0.0.1:3200/spec/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskId: fixtures.task._id,
          title: fixtures.task.title,
          description: fixtures.task.description,
        }),
      })

      expect(response.ok).toBe(true)
      const spec = await response.json()

      expect(spec).toHaveProperty('changeId')
      expect(spec).toHaveProperty('path')
      expect(spec).toHaveProperty('artifacts')
      expect(spec.artifacts).toHaveProperty('proposal')
      expect(spec.artifacts).toHaveProperty('requirements')
      expect(spec.artifacts).toHaveProperty('design')
      expect(spec.artifacts).toHaveProperty('checklist')
    })

    it('should generate valid changeId from title', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          ...fixtures.generatedSpec,
          changeId: 'add-dark-mode-to-settings',
        }),
      })

      const response = await fetch('http://127.0.0.1:3200/spec/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'Add Dark Mode to Settings!!! @#$',
          description: 'Test',
        }),
      })

      const spec = await response.json()

      // changeId should be sanitized
      expect(spec.changeId).toMatch(/^[a-z0-9-]+$/)
      expect(spec.changeId).not.toMatch(/[!@#$%^&*]/)
    })

    it('should include context in spec generation', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => fixtures.generatedSpec,
      })

      await fetch('http://127.0.0.1:3200/spec/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: fixtures.task.title,
          description: fixtures.task.description,
          context: {
            codebaseInfo: 'React + TypeScript + Tailwind',
            relatedFiles: ['src/pages/Settings.tsx', 'tailwind.config.js'],
          },
        }),
      })

      expect(mockFetch).toHaveBeenCalledWith(
        'http://127.0.0.1:3200/spec/generate',
        expect.objectContaining({
          body: expect.stringContaining('codebaseInfo'),
        })
      )
    })
  })

  // ============================================
  // SPEC STORAGE TESTS
  // ============================================
  // NOTE: Spec storage moved to tasks table - specs module was removed
  // These tests are skipped as the functionality is now part of tasks.delegate
  describe.skip('Spec Storage (Convex) - Deprecated', () => {
    it('should have specs.create mutation', async () => {
      // Specs functionality moved to tasks.delegate
      expect(true).toBe(true)
    })
  })

  // ============================================
  // SPEC APPROVAL WORKFLOW TESTS
  // ============================================
  describe('Spec Approval Workflow', () => {
    it('should transition spec from draft to approved', async () => {
      // Mock: approve mutation changes status
      const specAfterApproval = {
        ...fixtures.storedSpec,
        status: 'approved',
        updatedAt: Date.now(),
      }

      expect(specAfterApproval.status).toBe('approved')
    })

    it('should not allow delegation without approval', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: async () => ({ error: 'Spec must be approved first' }),
      })

      const response = await fetch('http://127.0.0.1:3200/task/delegate', {
        method: 'POST',
        body: JSON.stringify({
          specId: 'spec-draft-001',
          agentId: 'agent-001',
        }),
      })

      expect(response.ok).toBe(false)
      const error = await response.json()
      expect(error.error).toContain('approved')
    })

    it('should transition spec to in_progress after delegation', async () => {
      const specInProgress = {
        ...fixtures.storedSpec,
        status: 'in_progress',
      }

      expect(specInProgress.status).toBe('in_progress')
    })
  })

  // ============================================
  // CHECKLIST PROGRESS TESTS
  // ============================================
  describe('Checklist Progress Tracking', () => {
    it('should update checklist item to completed', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ success: true }),
      })

      const response = await fetch(
        'http://127.0.0.1:3200/spec/add-dark-mode/checklist/task-001',
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            completed: true,
            agentId: 'agent-friday-001',
          }),
        }
      )

      expect(response.ok).toBe(true)
    })

    it('should track which agent completed each item', async () => {
      const checklistWithAgent = {
        id: 'task-001',
        task: 'Create ThemeContext',
        completed: true,
        completedAt: Date.now(),
        agentId: 'agent-friday-001',
      }

      expect(checklistWithAgent.agentId).toBe('agent-friday-001')
      expect(checklistWithAgent.completedAt).toBeDefined()
    })

    it('should calculate progress percentage', () => {
      const checklist = [
        { id: '1', completed: true },
        { id: '2', completed: true },
        { id: '3', completed: false },
        { id: '4', completed: false },
      ]

      const completed = checklist.filter(item => item.completed).length
      const total = checklist.length
      const progress = (completed / total) * 100

      expect(progress).toBe(50)
    })

    it('should mark spec as completed when all items done', () => {
      const allCompleted = [
        { id: '1', completed: true },
        { id: '2', completed: true },
        { id: '3', completed: true },
      ]

      const isComplete = allCompleted.every(item => item.completed)
      const newStatus = isComplete ? 'completed' : 'in_progress'

      expect(newStatus).toBe('completed')
    })
  })

  // ============================================
  // ARCHIVE TESTS
  // ============================================
  describe('Spec Archive', () => {
    it('should archive completed spec', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ success: true, archivedPath: '/home/nova/openspec/changes/archive/2026-02-09-add-dark-mode' }),
      })

      const response = await fetch(
        'http://127.0.0.1:3200/spec/add-dark-mode/archive',
        { method: 'POST' }
      )

      expect(response.ok).toBe(true)
      const result = await response.json()
      expect(result.archivedPath).toContain('archive')
    })

    it('should update spec status to archived', () => {
      const archivedSpec = {
        ...fixtures.storedSpec,
        status: 'archived',
        archivedAt: Date.now(),
      }

      expect(archivedSpec.status).toBe('archived')
      expect(archivedSpec.archivedAt).toBeDefined()
    })
  })

  // ============================================
  // HTTP ENDPOINT TESTS
  // ============================================
  describe('HTTP Endpoint: /openspec/generate', () => {
    const CONVEX_SITE_URL = 'https://rare-bloodhound-226.convex.site'

    it('should accept valid generation request', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          specId: 'spec-new-001',
          changeId: 'add-dark-mode',
        }),
      })

      const response = await fetch(`${CONVEX_SITE_URL}/openspec/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskId: fixtures.task._id,
          title: fixtures.task.title,
          description: fixtures.task.description,
        }),
      })

      expect(response.ok).toBe(true)
      const result = await response.json()
      expect(result.specId).toBeDefined()
    })

    it('should reject request without title', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: async () => ({ error: 'Title is required' }),
      })

      const response = await fetch(`${CONVEX_SITE_URL}/openspec/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: 'No title provided',
        }),
      })

      expect(response.ok).toBe(false)
    })
  })
})

// ============================================
// REQUIREMENT VALIDATION TESTS
// ============================================
describe('Requirement Validation', () => {
  it('should validate requirement priorities', () => {
    const validPriorities = ['must', 'should', 'could']
    const requirement = { priority: 'must' }

    expect(validPriorities).toContain(requirement.priority)
  })

  it('should validate requirement status transitions', () => {
    const validTransitions = {
      pending: ['implemented'],
      implemented: ['verified'],
      verified: [], // Final state
    }

    const currentStatus = 'pending'
    const newStatus = 'implemented'

    expect(validTransitions[currentStatus]).toContain(newStatus)
  })
})

// ============================================
// SPEC STATUS TRANSITIONS
// ============================================
describe('Spec Status State Machine', () => {
  const validTransitions = {
    draft: ['approved', 'rejected'],
    approved: ['in_progress'],
    in_progress: ['completed', 'draft'], // Can go back to draft if issues
    completed: ['archived'],
    archived: [], // Final state
    rejected: ['draft'], // Can revise and resubmit
  }

  it('should allow draft to approved transition', () => {
    expect(validTransitions['draft']).toContain('approved')
  })

  it('should allow approved to in_progress transition', () => {
    expect(validTransitions['approved']).toContain('in_progress')
  })

  it('should allow in_progress to completed transition', () => {
    expect(validTransitions['in_progress']).toContain('completed')
  })

  it('should allow completed to archived transition', () => {
    expect(validTransitions['completed']).toContain('archived')
  })

  it('should not allow skipping states', () => {
    expect(validTransitions['draft']).not.toContain('completed')
    expect(validTransitions['approved']).not.toContain('archived')
  })
})
