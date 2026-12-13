<!--
  /: signed-in home placeholder (Feature 1 part B). Proves who is signed in and offers two exits.
  Replaced by the dashboard shell later. Visual layer only; the data below is fake placeholder data.
  Spec: docs/features/01-authentication/ui-spec.md section B4.
  The `default` layout is a bare wrapper (no header, no sidebar), so this page supplies the canvas.
-->
<template>
  <div class="min-h-dvh bg-canvas px-4 py-10 sm:pt-16">
    <main class="mx-auto w-full max-w-120">
      <AccountPanel
        :full-name="account.fullName"
        :email="account.email"
        :role="account.role"
        :shop-name="account.shopName"
        :can-switch-shop="account.shopCount > 1"
        :status="status"
        :signing-out="signingOut"
        @switch-shop="onSwitchShop"
        @sign-out="onSignOut"
        @retry="onRetry"
      />
    </main>
  </div>
</template>

<script setup lang="ts">
// Imports
import type { AccountPanelStatus } from '~/components/account/AccountPanel.vue'
import type { EmployeeRole } from '~/types/auth'

// Constants
interface PlaceholderAccount {
  fullName: string
  email: string
  role: EmployeeRole
  shopName: string
  shopCount: number
}

interface PreviewState {
  status: AccountPanelStatus
  signingOut: boolean
  account: Partial<PlaceholderAccount>
}

useHead({ title: 'Home - Coffee Hub' })

// TODO(frontend-developer): replace with the session from the auth store (SessionResponse):
// fullName/email/role from `employee`, shopName from `currentShop.name`, shopCount from `shops.length`.
// FAKE placeholder data, not a real person.
const PLACEHOLDER_ACCOUNT: PlaceholderAccount = {
  fullName: 'Sokha Chan',
  email: 'sokha@example.com',
  role: 'MANAGER',
  shopName: 'Riverside',
  shopCount: 2
  
}

const DEFAULT_PREVIEW: PreviewState = { status: 'ready', signingOut: false, account: {} }

// Dev-only state previews, opened with /?state=<name>. Dropped from production builds.
const PREVIEWS: Record<string, Partial<PreviewState>> = import.meta.dev
  ? {
      'default': {},
      'loading': { status: 'loading' },
      'error': { status: 'error' },
      'signing-out': { signingOut: true },
      'one-shop': { account: { shopCount: 1, role: 'CASHIER', fullName: 'Dara Kim', email: 'dara@example.com', shopName: 'Toul Kork' } },
      'owner': { account: { role: 'OWNER', fullName: 'Vanna Sok', email: 'vanna.owner@example.com', shopCount: 3 } },
      'long-names': {
        account: {
          fullName: 'Chanthavy Sreyleak Phalla-Rattanakosin',
          email: 'chanthavy.sreyleak.phalla@example.com',
          shopName: 'Riverside Night Market Kiosk (Sisowath Quay)'
        }
      }
    }
  : {}

const route = useRoute()

// Dev only: timer for the fake transitions
let previewTimer: ReturnType<typeof setTimeout> | undefined

// Hooks
onBeforeUnmount(() => clearTimeout(previewTimer))

// Refs
const status = ref<AccountPanelStatus>('ready')
const signingOut = ref(false)

// Computed
const previewName = computed(() => {
  if (!import.meta.dev) return 'default'
  const requested = route.query.state
  return typeof requested === 'string' && Object.hasOwn(PREVIEWS, requested) ? requested : 'default'
})

const preview = computed<PreviewState>(() => ({ ...DEFAULT_PREVIEW, ...PREVIEWS[previewName.value] }))

const account = computed<PlaceholderAccount>(() => ({ ...PLACEHOLDER_ACCOUNT, ...preview.value.account }))

// Watchers
watch(preview, (value) => {
  status.value = value.status
  signingOut.value = value.signingOut
}, { immediate: true })

// Functions
function onSwitchShop() {
  // A plain route change: nothing is lost, no confirmation (B4.2).
  navigateTo('/select-shop')
}

function onSignOut() {
  // TODO(frontend-developer): POST /api/v1/auth/logout through useApi() with signingOut true; then
  // (also on failure) clear the store and navigateTo('/login', { replace: true }) (B6).
  if (!import.meta.dev) return
  signingOut.value = true
  clearTimeout(previewTimer)
  previewTimer = setTimeout(() => navigateTo('/login', { replace: true }), 1000)
}

function onRetry() {
  // TODO(frontend-developer): reload the session with GET /api/v1/auth/me (status 'loading' meanwhile).
  if (!import.meta.dev) return
  status.value = 'loading'
  clearTimeout(previewTimer)
  previewTimer = setTimeout(() => {
    status.value = 'ready'
  }, 1000)
}
</script>
