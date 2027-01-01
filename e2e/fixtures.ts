// The `test` every spec uses: fails on browser problems, and collects coverage.

import { expect, test as base } from '@playwright/test'
import { addCoverageReport } from 'monocart-reporter'

type Fixtures = {
  expectedProblems: string[]
  problems: void
  coverage: void
}

export const test = base.extend<Fixtures>({
  // Problems a test causes on purpose. Set it with `test.use()` in a describe
  // block that holds only that test: all of them have to happen, in this order.
  // Firefox does not also log a failed request to the console, as the others do.
  expectedProblems: [[], { option: true }],

  // Listens on the context, not the page, to include the service worker's requests.
  problems: [
    async ({ context, expectedProblems }, use) => {
      const problems: string[] = []
      context.on('console', (message) => {
        if (message.type() !== 'error') return
        problems.push(`console error: ${message.text()}`)
      })
      context.on('weberror', (webError) => {
        problems.push(`page error: ${webError.error().message}`)
      })
      context.on('requestfailed', (request) => {
        problems.push(
          `request failed: ${request.url()} ${request.failure()?.errorText}`,
        )
      })
      context.on('response', (response) => {
        if (response.status() < 400) return
        problems.push(`${response.status()}: ${response.url()}`)
      })

      await use()

      expect(problems, 'problems reported by the browser').toEqual(
        expectedProblems,
      )
    },
    { auto: true },
  ],

  // Only Chromium can report coverage, and only the dev server's modules map
  // back to `src/`, so this skips the production build's project.
  coverage: [
    async ({ page }, use, testInfo) => {
      if (testInfo.project.name !== 'chromium') return use()
      await page.coverage.startJSCoverage({ resetOnNavigation: false })
      await use()
      await addCoverageReport(await page.coverage.stopJSCoverage(), testInfo)
    },
    { auto: true },
  ],
})

export { expect }
