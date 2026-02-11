import { test, expect } from '@playwright/test'

/**
 * Visual Regression Tests
 *
 * Captures screenshots of each page and compares them against baselines.
 * Run `npx playwright test --update-snapshots` to update baselines.
 */

const pages = [
  { name: 'mission-control', navigate: 'mission', label: 'Mission Control' },
  { name: 'channels', navigate: 'channels', label: 'Channels' },
  { name: 'agent-codex', navigate: 'codex', label: 'Agent Codex' },
  { name: 'task-kanban', navigate: 'kanban', label: 'Task Kanban' },
  { name: 'voice-room', navigate: 'voice', label: 'Voice Room' },
  { name: 'daily-standup', navigate: 'standup', label: 'Daily Standup' },
  { name: 'memory-base', navigate: 'memory', label: 'Memory Base' },
  { name: 'agent-factory', navigate: 'factory', label: 'Agent Factory' },
  { name: 'settings', navigate: 'settings', label: 'Settings' },
]

test.describe('Visual Regression', () => {
  test.describe.configure({ retries: 0 }) // No retries for visual tests

  for (const { name, navigate, label } of pages) {
    test(`${label} matches snapshot`, async ({ page }) => {
      await page.goto('/')

      // Navigate to page
      if (navigate !== 'mission') {
        await page.getByRole('button', { name: new RegExp(label, 'i') }).click()
      }

      // Wait for animations and content to settle
      await page.waitForTimeout(1000)

      // Hide any dynamic content that changes between runs
      await page.evaluate(() => {
        // Hide timestamps, live indicators, etc.
        document.querySelectorAll('[data-testid="timestamp"], .animate-pulse').forEach((el) => {
          ;(el as HTMLElement).style.visibility = 'hidden'
        })
      })

      // Take full page screenshot
      await expect(page).toHaveScreenshot(`${name}.png`, {
        fullPage: true,
        animations: 'disabled',
        mask: [
          // Mask dynamic content areas
          page.locator('[data-testid="live-timestamp"]'),
          page.locator('.animate-pulse'),
        ],
      })
    })
  }

  test('command palette matches snapshot', async ({ page }) => {
    await page.goto('/')

    // Open command palette
    await page.keyboard.press('Meta+k')
    await page.waitForTimeout(300)

    // Take screenshot of command palette
    await expect(page.locator('[role="dialog"]')).toHaveScreenshot('command-palette.png', {
      animations: 'disabled',
    })
  })
})

test.describe('Responsive Visual Tests', () => {
  const viewports = [
    { name: 'mobile', width: 375, height: 667 },
    { name: 'tablet', width: 768, height: 1024 },
    { name: 'desktop', width: 1440, height: 900 },
    { name: 'wide', width: 1920, height: 1080 },
  ]

  for (const viewport of viewports) {
    test(`Mission Control at ${viewport.name} viewport`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height })
      await page.goto('/')
      await page.waitForTimeout(1000)

      await expect(page).toHaveScreenshot(`mission-control-${viewport.name}.png`, {
        fullPage: false,
        animations: 'disabled',
      })
    })
  }
})

test.describe('Component State Screenshots', () => {
  test('navigation hover states', async ({ page }) => {
    await page.goto('/')
    await page.waitForTimeout(500)

    // Hover over a nav button
    await page.getByRole('button', { name: /Channels/i }).hover()
    await page.waitForTimeout(200)

    await expect(page.locator('nav, [role="navigation"]').first()).toHaveScreenshot('nav-hover.png', {
      animations: 'disabled',
    })
  })

  test('dark theme consistency', async ({ page }) => {
    await page.goto('/')

    // Check that dark theme colors are applied
    const bgColor = await page.evaluate(() => {
      return window.getComputedStyle(document.body).backgroundColor
    })

    // Should be a dark color (low RGB values)
    expect(bgColor).toMatch(/rgb\((\d{1,2}), (\d{1,2}), (\d{1,2})\)/)
  })
})
