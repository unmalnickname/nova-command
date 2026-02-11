#!/usr/bin/env node

/**
 * Lighthouse Audit Script
 *
 * Run: node scripts/lighthouse-audit.mjs
 *
 * Requires the dev server to be running: npm run dev
 */

import lighthouse from 'lighthouse'
import * as chromeLauncher from 'chrome-launcher'
import { writeFileSync, mkdirSync } from 'fs'

const BASE_URL = 'http://localhost:5173'

const pages = [
  { name: 'Mission Control', path: '/' },
  // Add more pages when URL routing is implemented
]

async function runAudit() {
  console.log('\n🔍 Starting Lighthouse Audit...\n')

  const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless'] })

  const results = []

  for (const page of pages) {
    console.log(`Auditing: ${page.name}`)

    const runnerResult = await lighthouse(`${BASE_URL}${page.path}`, {
      logLevel: 'error',
      output: 'json',
      onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
      port: chrome.port,
    })

    if (!runnerResult) {
      console.error(`Failed to audit ${page.name}`)
      continue
    }

    const { lhr } = runnerResult

    const scores = {
      page: page.name,
      performance: Math.round(lhr.categories.performance.score * 100),
      accessibility: Math.round(lhr.categories.accessibility.score * 100),
      bestPractices: Math.round(lhr.categories['best-practices'].score * 100),
      seo: Math.round(lhr.categories.seo.score * 100),
    }

    results.push(scores)

    // Extract key metrics
    const metrics = {
      FCP: lhr.audits['first-contentful-paint']?.displayValue,
      LCP: lhr.audits['largest-contentful-paint']?.displayValue,
      TBT: lhr.audits['total-blocking-time']?.displayValue,
      CLS: lhr.audits['cumulative-layout-shift']?.displayValue,
      SI: lhr.audits['speed-index']?.displayValue,
    }

    console.log(`  Performance: ${scores.performance}%`)
    console.log(`  Accessibility: ${scores.accessibility}%`)
    console.log(`  Best Practices: ${scores.bestPractices}%`)
    console.log(`  SEO: ${scores.seo}%`)
    console.log(`  Metrics: FCP=${metrics.FCP}, LCP=${metrics.LCP}, CLS=${metrics.CLS}`)
    console.log('')
  }

  await chrome.kill()

  // Print summary table
  console.log('\n=== Lighthouse Audit Summary ===\n')
  console.table(results)

  // Save results
  mkdirSync('test-results', { recursive: true })
  writeFileSync(
    'test-results/lighthouse-report.json',
    JSON.stringify(results, null, 2)
  )
  console.log('\n📊 Report saved to test-results/lighthouse-report.json')

  // Check for failing scores
  const failingPages = results.filter(
    (r) => r.performance < 50 || r.accessibility < 80
  )

  if (failingPages.length > 0) {
    console.log('\n⚠️  Warning: Some pages have low scores:')
    failingPages.forEach((p) => {
      console.log(`  - ${p.page}: Performance=${p.performance}%, Accessibility=${p.accessibility}%`)
    })
    process.exit(1)
  }

  console.log('\n✅ All pages passed Lighthouse audit!\n')
}

runAudit().catch((err) => {
  console.error('Lighthouse audit failed:', err)
  process.exit(1)
})
