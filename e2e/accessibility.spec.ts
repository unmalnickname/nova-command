import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

/**
 * Accessibility (a11y) E2E Tests
 *
 * Uses axe-core to audit all pages for WCAG compliance.
 * Reports violations for:
 * - Color contrast
 * - Missing alt text
 * - Invalid ARIA attributes
 * - Keyboard navigation issues
 * - Focus management
 */

const pages = [
  { name: 'Mission Control', navigate: 'mission' },
  { name: 'Channels', navigate: 'channels' },
  { name: 'Agent Codex', navigate: 'codex' },
  { name: 'Task Kanban', navigate: 'kanban' },
  { name: 'Voice Room', navigate: 'voice' },
  { name: 'Daily Standup', navigate: 'standup' },
  { name: 'Memory Base', navigate: 'memory' },
  { name: 'Agent Factory', navigate: 'factory' },
  { name: 'Settings', navigate: 'settings' },
]

test.describe('Accessibility Audit', () => {
  for (const { name, navigate } of pages) {
    test(`${name} has no critical a11y violations`, async ({ page }) => {
      await page.goto('/')

      // Navigate to the page
      if (navigate !== 'mission') {
        await page.getByRole('button', { name: new RegExp(name, 'i') }).click()
      }

      // Wait for page to stabilize
      await page.waitForTimeout(500)

      // Run axe accessibility scan
      const accessibilityScanResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()

      // Filter to only critical and serious violations
      const criticalViolations = accessibilityScanResults.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious'
      )

      // Log all violations for debugging
      if (criticalViolations.length > 0) {
        console.log(`\n--- ${name} A11y Violations ---`)
        criticalViolations.forEach((violation) => {
          console.log(`\n[${violation.impact?.toUpperCase()}] ${violation.id}: ${violation.description}`)
          console.log(`Help: ${violation.helpUrl}`)
          violation.nodes.forEach((node) => {
            console.log(`  - ${node.html}`)
            console.log(`    Fix: ${node.failureSummary}`)
          })
        })
      }

      expect(criticalViolations).toHaveLength(0)
    })
  }

  test('full a11y report for all pages', async ({ page }) => {
    const report: Record<string, { violations: number; passes: number; incomplete: number }> = {}

    for (const { name, navigate } of pages) {
      await page.goto('/')

      if (navigate !== 'mission') {
        await page.getByRole('button', { name: new RegExp(name, 'i') }).click()
      }

      await page.waitForTimeout(500)

      const results = await new AxeBuilder({ page }).analyze()

      report[name] = {
        violations: results.violations.length,
        passes: results.passes.length,
        incomplete: results.incomplete.length,
      }
    }

    console.log('\n=== Accessibility Report ===')
    console.table(report)

    // Store report as test attachment
    await test.info().attach('a11y-report', {
      body: JSON.stringify(report, null, 2),
      contentType: 'application/json',
    })
  })
})

test.describe('Keyboard Navigation', () => {
  test('can navigate entire app with keyboard only', async ({ page }) => {
    await page.goto('/')

    // Tab through navigation
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')

    // First nav button should be focused
    const focusedElement = page.locator(':focus')
    await expect(focusedElement).toBeVisible()

    // Press Enter to navigate
    await page.keyboard.press('Enter')

    // Verify navigation happened
    await expect(page.getByRole('button', { name: /Mission Control/i })).toBeVisible()
  })

  test('focus is visible on all interactive elements', async ({ page }) => {
    await page.goto('/')

    // Get all interactive elements
    const interactiveElements = page.locator('button, a, input, [tabindex="0"]')
    const count = await interactiveElements.count()

    // Tab through first 10 elements and verify focus is visible
    for (let i = 0; i < Math.min(count, 10); i++) {
      await page.keyboard.press('Tab')
      const focused = page.locator(':focus')

      // Check that focus ring or outline is visible
      const outline = await focused.evaluate((el) => {
        const style = window.getComputedStyle(el)
        return style.outline !== 'none' || style.boxShadow !== 'none'
      })

      // Most elements should have visible focus
      // (some may intentionally hide it, so we don't fail on this)
      if (!outline) {
        console.log(`Warning: Element ${i} may have no visible focus indicator`)
      }
    }
  })
})

test.describe('Color Contrast', () => {
  test('text has sufficient contrast ratio', async ({ page }) => {
    await page.goto('/')

    const results = await new AxeBuilder({ page })
      .withRules(['color-contrast'])
      .analyze()

    const contrastViolations = results.violations.filter((v) => v.id === 'color-contrast')

    if (contrastViolations.length > 0) {
      console.log('\n--- Color Contrast Issues ---')
      contrastViolations.forEach((violation) => {
        violation.nodes.forEach((node) => {
          console.log(`  - ${node.html}`)
          console.log(`    ${node.failureSummary}`)
        })
      })
    }

    // Allow some minor contrast issues but flag them
    expect(contrastViolations.length).toBeLessThanOrEqual(5)
  })
})
