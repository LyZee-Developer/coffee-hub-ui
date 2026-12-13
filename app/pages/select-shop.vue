<template>
  <AuthShopPicker
    :full-name="auth.session?.employee.fullName"
    :email="auth.session?.employee.email"
    :shops="auth.session?.shops"
    :current-shop-id="auth.currentShop?.id ?? null"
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
import { useAuthStore } from '~/store/auth'
import type { ShopPickerError, ShopPickerStatus } from '~/components/auth/ShopPicker.vue'

// Constants
definePageMeta({ layout: 'auth' })

const { t } = useI18n()

useHead({ title: () => t('pageTitle', { page: t('shopPicker.title') }) })

const auth = useAuthStore()

// Refs
const loading = ref(false)
const selectingShopId = ref<number | null>(null)
const error = ref<ShopPickerError | null>(null)
const signingOut = ref(false)

// Computed
const status = computed<ShopPickerStatus>(() => {
  if (loading.value) return 'loading'
  if (!auth.session) return 'error'
  return selectingShopId.value !== null ? 'selecting' : 'ready'
})

// Functions
async function onSelect(shopId: number) {
  error.value = null
  selectingShopId.value = shopId
  try {
    await auth.selectShop(shopId)
    // Stay 'selecting' until the route has changed.
    await navigateTo('/')
  } catch (e) {
    // A 401 was already handled by useApi (redirect to /login).
    selectingShopId.value = null
    error.value = toProblem(e)?.code === 'SHOP_NOT_ALLOWED' ? 'shop-not-allowed' : 'select-failed'
  }
}

async function onRetry() {
  loading.value = true
  await auth.fetchMe()
  loading.value = false
  if (!auth.session && !auth.loadFailed) await navigateTo('/login', { replace: true })
}

async function onSignOut() {
  signingOut.value = true
  await auth.logout()
  await navigateTo('/login', { replace: true })
}
</script>
