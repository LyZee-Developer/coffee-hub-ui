import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

// Unit tests for plain TypeScript (app/utils). They run in Node, without Nuxt: utils import each
// other explicitly, so no auto-imports are needed. Component tests would need @nuxt/test-utils later.
// Start them with `npm test` (scripts/run-vitest.mjs), not `npx vitest`: see that file for why.
export default defineConfig({
  resolve: {
    alias: {
      '~': fileURLToPath(new URL('./app', import.meta.url))
    }
  },
  test: {
    include: ['test/unit/**/*.test.ts'],
    environment: 'node'
  }
})
