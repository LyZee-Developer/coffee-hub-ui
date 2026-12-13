// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(
  {
    // Git-ignored runtime files written by an external modernize tool; not our code
    ignores: ['.github/modernize/**']
  },
  {
    // .vue file order (CLAUDE.md): template, then script, then script setup, then style
    files: ['**/*.vue'],
    rules: {
      'vue/block-order': ['error', { order: ['template', 'script:not([setup])', 'script[setup]', 'style'] }]
    }
  }
)
