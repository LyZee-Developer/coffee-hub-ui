// https://nuxt.com/docs/api/configuration/nuxt-config
const backendUrl = process.env.NUXT_BACKEND_URL || 'http://localhost:8080'

export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui'
  ],

  // Dashboard app: client-side rendering only
  ssr: false,

  devtools: {
    enabled: true
  },

  app: {
    head: {
      title: 'Coffee Hub',
      htmlAttrs: { lang: 'en' },
      link: [{ rel: 'icon', href: '/favicon.ico' }]
    }
  },

  css: ['~/assets/css/main.css'],

  ui: {
    eslint: {
      rules: {
        'no-unknown-classes': 'error',
        'no-conflicting-classes': 'error',
        'no-palette-colors': 'error'
      }
    }
  },

  // The browser only talks to this Nuxt server; /api/** is forwarded to Spring Boot (no CORS)
  routeRules: {
    '/api/**': { proxy: `${backendUrl}/api/**` }
  },

  compatibilityDate: '2026-06-30',

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  },

  // Satoshi from Fontshare, downloaded at build time and self-hosted by @nuxt/fonts
  // (bundled with Nuxt UI). Weights 400 and 500 only (docs/design/design-system.md 3.1).
  fonts: {
    families: [
      { name: 'Satoshi', provider: 'fontshare', weights: [400, 500], styles: ['normal'] }
    ]
  }
})
