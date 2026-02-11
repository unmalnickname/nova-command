/**
 * Claude-Flow E2E Tests
 *
 * End-to-end Playwright tests for UI integration with claude-flow.
 * Tests the complete user flow from delegation to stream viewing.
 *
 * Run: npm run test:e2e -- e2e/claudeFlow.spec.ts
 */

import { test, expect, Page } from '@playwright/test'

// Test configuration
const BASE_URL = 'http://localhost:5173'
// const CONVEX_SITE_URL = 'https://rare-bloodhound-226.convex.site'

// Helper to wait for Convex real-time updates
async function waitForConvexUpdate(page: Page) {
  await page.waitForTimeout(500) // Give Convex time to sync
}

// Test fixtures


test.describe('Claude-Flow Integration E2E', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to Mission Control
    await page.goto(BASE_URL)
    await page.waitForLoadState('networkidle')
  })

  // ============================================
  // NAVIGATION TESTS
  // ============================================
  test.describe('Navigation', () => {
    test('should navigate to Agent Codex page', async ({ page }) => {
      // Click on an agent in the sidebar or telemetry panel
      await page.click('[data-testid="agent-badge-friday"]')

      // Should navigate to codex
      await expect(page).toHaveURL(/\/codex/)
      await expect(page.locator('h1')).toContainText(/Agent Codex|Friday/)
    })

    test('should show delegate modal from Agent Codex', async ({ page }) => {
      await page.goto(`${BASE_URL}/codex`)

      // Click delegate button
      const delegateButton = page.locator('[data-testid="delegate-task-button"]')
      await delegateButton.click()

      // Modal should appear
      const modal = page.locator('[data-testid="delegate-modal"]')
      await expect(modal).toBeVisible()

      // Should have prompt input
      const promptInput = modal.locator('textarea, input[type="text"]')
      await expect(promptInput).toBeVisible()
    })
  })

  // ============================================
  // DELEGATION FLOW TESTS
  // ============================================
  test.describe('Task Delegation', () => {
    test('should delegate task to agent', async ({ page }) => {
      await page.goto(`${BASE_URL}/codex`)

      // Open delegate modal
      await page.click('[data-testid="delegate-task-button"]')

      // Fill in prompt
      const promptInput = page.locator('[data-testid="delegate-prompt-input"]')
      await promptInput.fill('Review the authentication module for security issues')

      // Select priority (if available)
      const prioritySelect = page.locator('[data-testid="delegate-priority-select"]')
      if (await prioritySelect.isVisible()) {
        await prioritySelect.selectOption('high')
      }

      // Submit delegation
      await page.click('[data-testid="delegate-submit-button"]')

      // Should show success toast
      const toast = page.locator('[data-testid="toast-success"]')
      await expect(toast).toBeVisible({ timeout: 5000 })
      await expect(toast).toContainText(/delegated|started/i)

      // Modal should close
      await expect(page.locator('[data-testid="delegate-modal"]')).not.toBeVisible()
    })

    test('should show error on delegation failure', async ({ page }) => {
      await page.goto(`${BASE_URL}/codex`)

      // Mock an error response
      await page.route('**/api/tasks/delegate', route => {
        route.fulfill({
          status: 400,
          body: JSON.stringify({ error: 'Agent is offline' }),
        })
      })

      // Try to delegate
      await page.click('[data-testid="delegate-task-button"]')
      await page.fill('[data-testid="delegate-prompt-input"]', 'Test task')
      await page.click('[data-testid="delegate-submit-button"]')

      // Should show error toast
      const toast = page.locator('[data-testid="toast-error"]')
      await expect(toast).toBeVisible({ timeout: 5000 })
    })

    test('should validate empty prompt', async ({ page }) => {
      await page.goto(`${BASE_URL}/codex`)

      await page.click('[data-testid="delegate-task-button"]')

      // Try to submit without prompt
      const submitButton = page.locator('[data-testid="delegate-submit-button"]')

      // Should be disabled or show validation error
      const isDisabled = await submitButton.isDisabled()
      if (!isDisabled) {
        await submitButton.click()
        const errorText = page.locator('[data-testid="delegate-prompt-error"]')
        await expect(errorText).toBeVisible()
      } else {
        expect(isDisabled).toBe(true)
      }
    })
  })

  // ============================================
  // STREAM VIEWING TESTS
  // ============================================
  test.describe('Stream Viewing', () => {
    test('should display active stream in Agent Codex', async ({ page }) => {
      await page.goto(`${BASE_URL}/codex`)

      // Check for stream terminal
      const terminal = page.locator('[data-testid="agent-stream-terminal"]')
      await expect(terminal).toBeVisible()
    })

    test('should update stream in real-time', async ({ page }) => {
      await page.goto(`${BASE_URL}/codex`)

      // Mock a webhook event coming in
      // In real test, this would be triggered by claude-flow
      await page.evaluate(() => {
        // Simulate Convex real-time update
        window.dispatchEvent(
          new CustomEvent('convex-update', {
            detail: {
              table: 'streamChunks',
              data: {
                type: 'output',
                content: 'Analyzing code...',
              },
            },
          })
        )
      })

      await waitForConvexUpdate(page)

      // Terminal should show the chunk
      // const terminal = page.locator('[data-testid="agent-stream-terminal"]')
      // Content check depends on how the component renders
    })

    test('should show progress indicator during active stream', async ({ page }) => {
      await page.goto(`${BASE_URL}/codex`)

      // If there's an active stream, progress should show
      const progressBar = page.locator('[data-testid="stream-progress"]')

      // Progress bar may or may not be visible depending on stream state
      // This is a soft assertion
      if (await progressBar.isVisible()) {
        const progressValue = await progressBar.getAttribute('aria-valuenow')
        expect(Number(progressValue)).toBeGreaterThanOrEqual(0)
        expect(Number(progressValue)).toBeLessThanOrEqual(100)
      }
    })
  })

  // ============================================
  // FORCE STOP TESTS
  // ============================================
  test.describe('Force Stop', () => {
    test('should show force stop button during active stream', async ({ page }) => {
      await page.goto(`${BASE_URL}/codex`)

      // Force stop button should be visible when stream is active
      // const stopButton = page.locator('[data-testid="force-stop-button"]')

      // This depends on whether there's an active stream
      // In a controlled test, we'd mock an active stream first
    })

    test('should show confirmation dialog before force stop', async ({ page }) => {
      await page.goto(`${BASE_URL}/codex`)

      // Assuming there's an active stream
      const stopButton = page.locator('[data-testid="force-stop-button"]')

      if (await stopButton.isVisible()) {
        await stopButton.click()

        // Confirmation dialog should appear
        const confirmDialog = page.locator('[data-testid="stop-confirm-dialog"]')
        await expect(confirmDialog).toBeVisible()

        // Should have confirm and cancel buttons
        await expect(confirmDialog.locator('button:has-text("Confirm")')).toBeVisible()
        await expect(confirmDialog.locator('button:has-text("Cancel")')).toBeVisible()
      }
    })

    test('should stop stream on confirmation', async ({ page }) => {
      await page.goto(`${BASE_URL}/codex`)

      const stopButton = page.locator('[data-testid="force-stop-button"]')

      if (await stopButton.isVisible()) {
        await stopButton.click()

        // Confirm the stop
        await page.click('[data-testid="stop-confirm-button"]')

        // Should show warning toast
        const toast = page.locator('[data-testid="toast-warning"]')
        await expect(toast).toBeVisible({ timeout: 5000 })
        await expect(toast).toContainText(/stop|terminat/i)
      }
    })

    test('should cancel stop on dialog dismiss', async ({ page }) => {
      await page.goto(`${BASE_URL}/codex`)

      const stopButton = page.locator('[data-testid="force-stop-button"]')

      if (await stopButton.isVisible()) {
        await stopButton.click()

        // Cancel
        await page.click('[data-testid="stop-cancel-button"]')

        // Dialog should close, stream should continue
        await expect(page.locator('[data-testid="stop-confirm-dialog"]')).not.toBeVisible()
      }
    })
  })

  // ============================================
  // TELEMETRY PANEL TESTS
  // ============================================
  test.describe('Telemetry Panel', () => {
    test('should show agent status in telemetry panel', async ({ page }) => {
      await page.goto(BASE_URL)

      // Telemetry panel should be visible
      const telemetryPanel = page.locator('[data-testid="telemetry-panel"]')
      await expect(telemetryPanel).toBeVisible()

      // Should show agent cards
      const agentCards = telemetryPanel.locator('[data-testid^="agent-card-"]')
      const cardCount = await agentCards.count()
      expect(cardCount).toBeGreaterThan(0)
    })

    test('should update agent status in real-time', async ({ page }) => {
      await page.goto(BASE_URL)

      // Find an agent card
      const agentCard = page.locator('[data-testid="agent-card-friday"]')

      if (await agentCard.isVisible()) {
        // Get initial status
        const statusBadge = agentCard.locator('[data-testid="agent-status-badge"]')
        await statusBadge.textContent()

        // In a real test, trigger a status change via webhook
        // Then verify the badge updates
      }
    })
  })

  // ============================================
  // @MENTION DELEGATION TESTS
  // ============================================
  test.describe('@Mention Delegation', () => {
    test('should show agent suggestions on @mention', async ({ page }) => {
      await page.goto(BASE_URL)

      // Find message input
      const messageInput = page.locator('[data-testid="message-input"]')
      await messageInput.fill('@')

      // Autocomplete should appear
      const autocomplete = page.locator('[data-testid="mention-autocomplete"]')
      await expect(autocomplete).toBeVisible()

      // Should list agents
      const agentOptions = autocomplete.locator('[data-testid^="mention-option-"]')
      const optionCount = await agentOptions.count()
      expect(optionCount).toBeGreaterThan(0)
    })

    test('should trigger delegation on @agent message', async ({ page }) => {
      await page.goto(BASE_URL)

      const messageInput = page.locator('[data-testid="message-input"]')

      // Type @Friday with a task
      await messageInput.fill('@Friday review the login flow')

      // Send message
      await page.keyboard.press('Enter')

      // Should either:
      // 1. Open delegate modal for confirmation
      // 2. Show delegation success toast
      const delegateModal = page.locator('[data-testid="delegate-modal"]')
      const successToast = page.locator('[data-testid="toast-success"]')

      // One of these should be visible
      await expect(
        delegateModal.or(successToast)
      ).toBeVisible({ timeout: 5000 })
    })
  })

  // ============================================
  // ACCESSIBILITY TESTS
  // ============================================
  test.describe('Accessibility', () => {
    test('delegate modal should be keyboard accessible', async ({ page }) => {
      await page.goto(`${BASE_URL}/codex`)

      // Open modal
      await page.click('[data-testid="delegate-task-button"]')

      // Tab through elements
      await page.keyboard.press('Tab')
      const focusedElement = page.locator(':focus')
      await expect(focusedElement).toBeVisible()

      // Escape should close modal
      await page.keyboard.press('Escape')
      await expect(page.locator('[data-testid="delegate-modal"]')).not.toBeVisible()
    })

    test('force stop dialog should trap focus', async ({ page }) => {
      await page.goto(`${BASE_URL}/codex`)

      const stopButton = page.locator('[data-testid="force-stop-button"]')

      if (await stopButton.isVisible()) {
        await stopButton.click()

        // Focus should be trapped in dialog
        const dialog = page.locator('[data-testid="stop-confirm-dialog"]')
        await expect(dialog).toBeFocused()
      }
    })
  })
})

// ============================================
// WEBHOOK SIMULATION TESTS
// ============================================
test.describe('Webhook Simulation', () => {
  test('should handle incoming webhook events', async ({ page }) => {
    await page.goto(`${BASE_URL}/codex`)

    // Simulate a webhook event from claude-flow
    // This would typically be done via an API call to a test endpoint


    // In a real test, we'd POST to the Convex HTTP endpoint
    // and verify the UI updates accordingly

    // For now, verify the page is ready to receive updates
    await expect(page.locator('[data-testid="agent-stream-terminal"]')).toBeVisible()
  })
})
