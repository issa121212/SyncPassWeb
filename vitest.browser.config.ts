import { defineConfig, mergeConfig } from 'vitest/config'
import { playwright } from '@vitest/browser-playwright'
import vite from './vite.config.ts'

export default mergeConfig(
  vite,
  defineConfig({
    test: {
      include: ['src/browser/**/*.browser.test.tsx'],
      testTimeout: 15000,
      reporters: ['default', ['html', { outputDir: 'reports/browser', singleFile: true }], 'json'],
      outputFile: { json: 'reports/browser/results.json' },
      browser: {
        enabled: true,
        provider: playwright(),
        instances: [{ browser: 'chromium' }],
        headless: true,
        viewport: { width: 1366, height: 900 },
        screenshotDirectory: 'reports/browser/screenshots',
      },
    },
  }),
)
