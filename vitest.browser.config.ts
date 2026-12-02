import { defineConfig, mergeConfig } from 'vitest/config'
import { playwright } from '@vitest/browser-playwright'
import vite from './vite.config.ts'

export default mergeConfig(
  vite,
  defineConfig({
    // Pages and the QR reader load lazily. Discover these before the first test
    // so Vite does not rebuild dependencies and reload the active browser.
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        'vitest-browser-react',
        'wouter',
        'react-oidc-context',
        'oidc-client-ts',
        '@tanstack/react-query',
        'react-hook-form',
        '@hookform/resolvers/zod',
        'zod',
        'qrcode.react',
        '@zxing/browser',
      ],
    },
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
