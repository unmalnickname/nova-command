import { test, expect } from '@playwright/test'

/**
 * Navigation E2E Tests
 *
 * Tests the main navigation system including:
 * - Initial page load
 * - Navigation between pages
 * - Command palette (CMD+K)
 * - Navigation persistence
 */

test.describe('Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('loads Mission Control by default', async ({ page }) => {
    // Check that Mission Control is the default page
    await expect(page.getByRole('button', { name: /Mission Control/i })).toHaveClass(/bg-accent-primary/)
  })

  test('navigates to all pages via nav buttons', async ({ page }) => {
    const pages = [
      { name: 'Channels', selector: 'Channels' },
      { name: 'Agent Codex', selector: 'Agent Codex' },
      { name: 'Task Kanban', selector: 'Task Kanban' },
      { name: 'Voice Room', selector: 'Voice Room' },
      { name: 'Daily Standup', selector: 'Daily Standup' },
      { name: 'Memory Base', selector: 'Memory Base' },
      { name: 'Agent Factory', selector: 'Agent Factory' },
      { name: 'Settings', selector: 'Settings' },
    ]

    for (const { selector } of pages) {
      await page.getByRole('button', { name: new RegExp(selector, 'i') }).click()
      await expect(page.getByRole('button', { name: new RegExp(selector, 'i') })).toHaveClass(/bg-accent-primary/)
    }
  })

  test('opens command palette with CMD+K', async ({ page }) => {
    await page.keyboard.press('Meta+k')
    await expect(page.getByPlaceholder(/search commands/i)).toBeVisible()
  })

  test('navigates via command palette', async ({ page }) => {
    // Open command palette
    await page.keyboard.press('Meta+k')

    // Search for Agent Codex
    await page.getByPlaceholder(/search commands/i).fill('Agent Codex')

    // Click the result
    await page.getByText('Go to Agent Codex').click()

    // Verify navigation
    await expect(page.getByRole('button', { name: /Agent Codex/i })).toHaveClass(/bg-accent-primary/)
  })

  test('closes command palette with Escape', async ({ page }) => {
    await page.keyboard.press('Meta+k')
    await expect(page.getByPlaceholder(/search commands/i)).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(page.getByPlaceholder(/search commands/i)).not.toBeVisible()
  })
})
