import { test, expect } from '@playwright/test'

/**
 * Performance E2E Tests
 *
 * Tests page load times, Core Web Vitals, and runtime performance.
 * For full Lighthouse audits, use: npm run test:lighthouse
 */

test.describe('Performance', () => {
  test('initial page load is fast', async ({ page }) => {
    const startTime = Date.now()

    await page.goto('/')

    // Wait for main content to be visible
    await page.waitForLoadState('domcontentloaded')

    const loadTime = Date.now() - startTime

    console.log(`Page load time: ${loadTime}ms`)

    // Should load within 3 seconds
    expect(loadTime).toBeLessThan(3000)
  })

  test('navigation between pages is fast', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')

    const pages = ['Channels', 'Agent Codex', 'Task Kanban', 'Settings']

    for (const pageName of pages) {
      const startTime = Date.now()

      await page.getByRole('button', { name: new RegExp(pageName, 'i') }).click()

      // Wait for page to render
      await page.waitForTimeout(100)

      const navTime = Date.now() - startTime

      console.log(`Navigation to ${pageName}: ${navTime}ms`)

      // Navigation should be instant (< 500ms)
      expect(navTime).toBeLessThan(500)
    }
  })

  test('measures Core Web Vitals', async ({ page }) => {
    await page.goto('/')

    // Wait for page to fully load
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(1000)

    // Collect Web Vitals
    const metrics = await page.evaluate(() => {
      return new Promise((resolve) => {
        const data: Record<string, number> = {}

        // Largest Contentful Paint
        new PerformanceObserver((list) => {
          const entries = list.getEntries()
          const lastEntry = entries[entries.length - 1] as PerformanceEntry & { startTime: number }
          data.LCP = lastEntry.startTime
        }).observe({ type: 'largest-contentful-paint', buffered: true })

        // First Input Delay (simulated)
        new PerformanceObserver((list) => {
          const entries = list.getEntries() as (PerformanceEntry & { processingStart: number; startTime: number })[]
          entries.forEach((entry) => {
            data.FID = entry.processingStart - entry.startTime
          })
        }).observe({ type: 'first-input', buffered: true })

        // Cumulative Layout Shift
        new PerformanceObserver((list) => {
          let cls = 0
          const entries = list.getEntries() as (PerformanceEntry & { hadRecentInput: boolean; value: number })[]
          entries.forEach((entry) => {
            if (!entry.hadRecentInput) {
              cls += entry.value
            }
          })
          data.CLS = cls
        }).observe({ type: 'layout-shift', buffered: true })

        // Give time for metrics to be collected
        setTimeout(() => {
          // Also get navigation timing
          const navTiming = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
          if (navTiming) {
            data.TTFB = navTiming.responseStart - navTiming.requestStart
            data.DOMContentLoaded = navTiming.domContentLoadedEventEnd - navTiming.startTime
            data.Load = navTiming.loadEventEnd - navTiming.startTime
          }

          resolve(data)
        }, 2000)
      })
    })

    console.log('\n=== Core Web Vitals ===')
    console.table(metrics)

    // Attach metrics to test report
    await test.info().attach('web-vitals', {
      body: JSON.stringify(metrics, null, 2),
      contentType: 'application/json',
    })

    // Assert on thresholds (Google's "Good" thresholds)
    const typedMetrics = metrics as Record<string, number>

    if (typedMetrics.LCP) {
      expect(typedMetrics.LCP).toBeLessThan(2500) // LCP should be < 2.5s
    }

    if (typedMetrics.CLS) {
      expect(typedMetrics.CLS).toBeLessThan(0.1) // CLS should be < 0.1
    }
  })

  test('no memory leaks during navigation', async ({ page }) => {
    await page.goto('/')

    // Get initial memory
    const initialMemory = await page.evaluate(() => {
      if ('memory' in performance) {
        return (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory?.usedJSHeapSize
      }
      return null
    })

    // Navigate between pages multiple times
    const pages = ['Channels', 'Agent Codex', 'Task Kanban', 'Mission Control']
    for (let i = 0; i < 5; i++) {
      for (const pageName of pages) {
        await page.getByRole('button', { name: new RegExp(pageName, 'i') }).click()
        await page.waitForTimeout(100)
      }
    }

    // Get final memory
    const finalMemory = await page.evaluate(() => {
      if ('memory' in performance) {
        return (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory?.usedJSHeapSize
      }
      return null
    })

    if (initialMemory && finalMemory) {
      const memoryGrowth = finalMemory - initialMemory
      const growthMB = memoryGrowth / 1024 / 1024

      console.log(`Memory growth after navigation: ${growthMB.toFixed(2)} MB`)

      // Should not grow more than 50MB after repeated navigation
      expect(growthMB).toBeLessThan(50)
    }
  })

  test('bundle size check', async ({ page }) => {
    await page.goto('/')

    // Get all loaded resources
    const resources = await page.evaluate(() => {
      const entries = performance.getEntriesByType('resource') as PerformanceResourceTiming[]
      return entries.map((entry) => ({
        name: entry.name,
        size: entry.transferSize,
        type: entry.initiatorType,
      }))
    })

    // Calculate total JS size
    const jsResources = resources.filter((r) => r.name.endsWith('.js') || r.name.includes('.js?'))
    const totalJSSize = jsResources.reduce((sum, r) => sum + (r.size || 0), 0)

    // Calculate total CSS size
    const cssResources = resources.filter((r) => r.name.endsWith('.css') || r.name.includes('.css?'))
    const totalCSSSize = cssResources.reduce((sum, r) => sum + (r.size || 0), 0)

    console.log(`\n=== Bundle Sizes ===`)
    console.log(`Total JS: ${(totalJSSize / 1024).toFixed(2)} KB`)
    console.log(`Total CSS: ${(totalCSSSize / 1024).toFixed(2)} KB`)
    console.log(`Total: ${((totalJSSize + totalCSSSize) / 1024).toFixed(2)} KB`)

    // JS bundle should be under 500KB (gzipped transfers)
    expect(totalJSSize).toBeLessThan(500 * 1024)
  })
})
