<!--
  /select-shop: choose the shop you're working at (Feature 1 part B).
  Visual layer only; the data below is fake placeholder data.
  Spec: docs/features/01-authentication/ui-spec.md section B3.
-->
<template>
  <AuthShopPicker
    :key="previewName"
    :full-name="session.fullName"
    :email="session.email"
    :shops="session.shops"
    :current-shop-id="session.currentShopId"
    :status="status"
    :selecting-shop-id="selectingShopId"
    :error="error"
    :signing-out="signingOut"
    @select="onSelect"
    @retry="onRetry"
    @sign-out="onSignOut"
  />
</template>

<script setup lang="ts">
// Imports
import type { ShopPickerError, ShopPickerStatus } from '~/components/auth/ShopPicker.vue'
import type { ShopSummary } from '~/types/auth'

// Constants
interface PlaceholderSession {
  fullName: string
  email: string
  shops: ShopSummary[]
  currentShopId: number | null
}

interface PreviewState {
  status: ShopPickerStatus
  selectingShopId: number | null
  error: ShopPickerError | null
  signingOut: boolean
  session: Partial<PlaceholderSession>
}

definePageMeta({ layout: 'auth' })

useHead({ title: 'Choose a shop - Coffee Hub' })

// TODO(frontend-developer): replace with the session from the auth store (SessionResponse):
// fullName/email from `employee`, `shops`, and currentShopId from `currentShop?.id`.
// FAKE placeholder data, not real people or shops.
const PLACEHOLDER_SESSION: PlaceholderSession = {
  fullName: 'Sokha Chan',
  email: 'sokha@example.com',
  shops: [
    { id: 7, name: 'Riverside' },
    { id: 8, name: 'Toul Kork' },
    { id: 9, name: 'Airport Kiosk' }
  ],
  currentShopId: 8
}

// Dev only: a business with many branches, to check the scrolling list (B3.6)
const MANY_SHOPS: ShopSummary[] = [
  'Airport Kiosk', 'BKK1 Corner', 'Chroy Changvar', 'Daun Penh', 'Kampot Riverside', 'Olympic Market',
  'Riverside', 'Russian Market', 'Sen Sok', 'Siem Reap Old Market', 'Toul Kork', 'Wat Phnom'
].map((name, index) => ({ id: 100 + index, name }))

const DEFAULT_PREVIEW: PreviewState = {
  status: 'ready',
  selectingShopId: null,
  error: null,
  signingOut: false,
  session: {}
}

// Dev-only state previews, opened with /select-shop?state=<name>. Dropped from production builds.
const PREVIEWS: Record<string, Partial<PreviewState>> = import.meta.dev
  ? {
      'default': {},
      'no-current': { session: { currentShopId: null } },
      'loading': { status: 'loading' },
      'selecting': { status: 'selecting', selectingShopId: 7 },
      'select-error': { error: 'select-failed' },
      'shop-not-allowed': { error: 'shop-not-allowed' },
      'load-error': { status: 'error' },
      'empty': { session: { shops: [], currentShopId: null } },
      'many': { session: { shops: MANY_SHOPS, currentShopId: 106 } },
      'signing-out': { signingOut: true }
    }
  : {}

const route = useRoute()

// Dev only: timer for the fake transitions
let previewTimer: ReturnType<typeof setTimeout> | undefined

// Hooks
onBeforeUnmount(() => clearTimeout(previewTimer))

// Refs
const status = ref<ShopPickerStatus>('ready')
const selectingShopId = ref<number | null>(null)
const error = ref<ShopPickerError | null>(null)
const signingOut = ref(false)

// Computed
const previewName = computed(() => {
  if (!import.meta.dev) return 'default'
  const requested = route.query.state
  return typeof requested === 'string' && Object.hasOwn(PREVIEWS, requested) ? requested : 'default'
})

const preview = computed<PreviewState>(() => ({ ...DEFAULT_PREVIEW, ...PREVIEWS[previewName.value] }))

const session = computed<PlaceholderSession>(() => ({ ...PLACEHOLDER_SESSION, ...preview.value.session }))

// Watchers
watch(preview, (value) => {
  status.value = value.status
  selectingShopId.value = value.selectingShopId
  error.value = value.error
  signingOut.value = value.signingOut
}, { immediate: true })

// Functions
function onSelect(shopId: number) {
  error.value = null
  // TODO(frontend-developer): PUT /api/v1/auth/current-shop { shopId } through useApi() with status
  // 'selecting' and selectingShopId set; on 200 keep 'selecting' until navigateTo('/') finishes. On
  // 403 SHOP_NOT_ALLOWED set error 'shop-not-allowed', on network/5xx 'select-failed', and status 'ready'.
  if (!import.meta.dev) return
  status.value = 'selecting'
  selectingShopId.value = shopId
  clearTimeout(previewTimer)
  previewTimer = setTimeout(() => navigateTo('/'), 1000)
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

function onSignOut() {
  // TODO(frontend-developer): POST /api/v1/auth/logout through useApi() with signingOut true; then
  // (also on failure) clear the store and navigateTo('/login', { replace: true }) (B6).
  if (!import.meta.dev) return
  signingOut.value = true
  clearTimeout(previewTimer)
  previewTimer = setTimeout(() => navigateTo('/login', { replace: true }), 1000)
}
</script>
