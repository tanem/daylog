// Production build journeys: every main view, and working offline.
// Run with `npm run verify`. Covers what the dev server does not have: the CSP,
// the bundle, the base path and the service worker.

import type { Page } from '@playwright/test'
import { test, expect } from './fixtures'
import { enableEncryption, navigateTo, saveEntry, unlockApp } from './helpers'

const TEST_PIN = 'testpin123'

const screenshot = async (page: Page, name: string): Promise<void> => {
  await page.screenshot({
    // Finishes the colour transitions, which would be caught part way through.
    animations: 'disabled',
    fullPage: true,
    path: `verify-results/screenshots/${name}.png`,
  })
}

test.beforeEach(async ({ page }) => {
  // A fixed Wednesday, so the dates and the attendance percentage are exact.
  // It is still Tuesday in UTC, which shows up a date taken from the wrong one.
  await page.clock.setFixedTime(new Date('2026-02-25T10:00:00+13:00'))
  await page.goto('./')
  await expect(
    page.locator('meta[http-equiv="Content-Security-Policy"]'),
  ).toHaveAttribute('content', /script-src 'self'; style-src 'self'/)
  await expect(
    page.getByRole('heading', { name: 'Log attendance' }),
  ).toBeVisible()
})

test('shows every main view', async ({ page }) => {
  await saveEntry(page, { date: '2026-02-23', reason: 'office' })
  await saveEntry(page, {
    date: '2026-02-24',
    reason: 'wfh',
    notes: 'Waiting for a delivery',
  })
  await saveEntry(page, { date: '2026-02-20', reason: 'leave' })
  await expect(page.locator('.entry-item')).toHaveCount(3)
  await screenshot(page, 'history')

  await page.getByRole('button', { name: /Edit entry for.*24/ }).click()
  await expect(page.getByLabel('Notes')).toHaveValue('Waiting for a delivery')
  await screenshot(page, 'edit-entry')

  await navigateTo(page, 'settings')
  await page.getByLabel('Enable attendance tracking').check()
  await page.getByLabel('Rolling window (weeks)').fill('2')
  await page.getByLabel('Rolling window (weeks)').press('Tab')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export as CSV' }).click()
  expect((await download).suggestedFilename()).toBe(
    'daylog-export-2026-02-25.csv',
  )
  await screenshot(page, 'settings')

  // Ten weekdays, less the leave day.
  await navigateTo(page, 'log')
  await expect(
    page.getByRole('status', { name: 'Attendance summary' }),
  ).toContainText('1 of 9 days in office')
  await screenshot(page, 'log')

  await page.getByRole('button', { name: /^Theme: Auto/ }).click()
  await page.getByRole('button', { name: /^Theme: Light/ }).click()
  await expect(page.getByRole('button', { name: /^Theme: Dark/ })).toBeVisible()
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark')
  await screenshot(page, 'log-dark')
})

test('encrypts entries and unlocks them', async ({ page }) => {
  await saveEntry(page, {
    date: '2026-02-24',
    reason: 'office',
    notes: 'Desk 4',
  })
  await enableEncryption(page, TEST_PIN)
  await screenshot(page, 'settings-encrypted')

  // The key is only held in memory, so a reload locks the app.
  await page.reload()
  await expect(
    page.getByRole('heading', { name: 'Unlock Daylog' }),
  ).toBeVisible()
  await screenshot(page, 'unlock')

  await unlockApp(page, TEST_PIN)
  await expect(
    page.getByRole('heading', { name: 'Log attendance' }),
  ).toBeVisible()
  await navigateTo(page, 'history')
  await expect(page.getByText('Desk 4')).toBeVisible()
})

test('works offline', async ({ context, page }) => {
  await saveEntry(page, { date: '2026-02-23', reason: 'office' })
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })

  await context.setOffline(true)
  await page.reload()
  await saveEntry(page, { date: '2026-02-24', reason: 'sick' })
  await expect(page.locator('.entry-item')).toHaveCount(2)
  await screenshot(page, 'offline')
})
