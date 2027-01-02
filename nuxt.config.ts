// https://nuxt.com/docs/api/configuration/nuxt-config
const backendUrl = process.env.NUXT_BACKEND_URL || 'http://localhost:8080'

export default defineNuxtConfig({
  modules: [
    '@pinia/nuxt',
    '@nuxt/eslint',
    '@nuxt/ui',
    '@nuxtjs/i18n'
  ],

  // Dashboard app: client-side rendering only
  ssr: false,

  devtools: {
    enabled: true
  },

  app: {
    head: {
      title: 'Coffee Hub',
      htmlAttrs: { lang: 'km' },
      // The .ico is for browsers that can't show an SVG icon.
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
        { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }
      ]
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

  // The browser only talks to this Nuxt server; /api/** is forwarded to Spring Boot (no CORS).
  // The browser leaves out the API version (owner's choice 2026-12-21): /api/auth/login -> /api/v1/auth/login.
  // When the backend moves to a new version, change it here only.
  routeRules: {
    '/api/**': { proxy: `${backendUrl}/api/v1/**` }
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
      { name: 'Satoshi', provider: 'fontshare', weights: [400, 500], styles: ['normal'] },
      // Khmer letters (Satoshi has none). The browser takes Khmer glyphs from here, Latin from Satoshi.
      // `global`: always load it; @nuxt/fonts otherwise only loads the first family of a font stack.
      { name: 'Kantumruy Pro', provider: 'google', weights: [400, 500], styles: ['normal'], subsets: ['khmer'], global: true }
    ]
  },

  // Khmer and English (owner's choice 2026-12-13). Texts live in i18n/locales/<code>/<area>.json,
  // one file per area (app shell, sign-in screens) so a feature edits only its own file.
  // Khmer is the default; the chosen language is saved on the device (see composables/useAppLocale.ts).
  // No URL prefix: /employees stays /employees in both languages.
  i18n: {
    locales: [
      { code: 'km', language: 'km-KH', name: 'ខ្មែរ', files: ['km/app.json', 'km/auth.json', 'km/businessSettings.json', 'km/branches.json', 'km/categories.json', 'km/employees.json', 'km/employeeReport.json', 'km/roles.json', 'km/permissions.json', 'km/permissionGroups.json', 'km/userAccounts.json', 'km/userPermissions.json'] },
      { code: 'en', language: 'en-US', name: 'English', files: ['en/app.json', 'en/auth.json', 'en/businessSettings.json', 'en/branches.json', 'en/categories.json', 'en/employees.json', 'en/employeeReport.json', 'en/roles.json', 'en/permissions.json', 'en/permissionGroups.json', 'en/userAccounts.json', 'en/userPermissions.json'] }
    ],
    defaultLocale: 'km',
    strategy: 'no_prefix',
    detectBrowserLanguage: false
  }
})
