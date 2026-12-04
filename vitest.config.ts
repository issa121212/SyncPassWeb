import { defineConfig, mergeConfig } from 'vitest/config'
import vite from './vite.config.ts'

export default mergeConfig(
  vite,
  defineConfig({
    test: {
      include: ['src/**/*.test.{ts,tsx}'],
      exclude: ['src/browser/**'],
      reporters: ['default', ['json', { outputFile: 'reports/unit/results.json' }]],
      coverage: {
        provider: 'v8',
        include: ['src/**/*.{ts,tsx}'],
        exclude: ['src/**/*.test.{ts,tsx}', 'src/browser/**', 'src/main.tsx'],
        reporter: ['text', 'html', 'json-summary'],
        reportsDirectory: 'reports/coverage',
      },
    },
  }),
)
