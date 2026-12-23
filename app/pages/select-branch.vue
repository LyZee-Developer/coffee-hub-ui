<template>
  <AuthBranchPicker
    :full-name="fullName"
    :username="auth.session?.employee.username"
    :branches="auth.session?.branches"
    :current-branch-id="auth.currentBranch?.id ?? null"
    :status="status"
    :selecting-branch-id="selectingBranchId"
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
import type { BranchPickerError, BranchPickerStatus } from '~/components/auth/BranchPicker.vue'

// Constants
definePageMeta({ layout: 'auth' })

const { t, locale } = useI18n()

useHead({ title: () => t('pageTitle', { page: t('branchPicker.title') }) })

const auth = useAuthStore()

// Refs
const loading = ref(false)
const selectingBranchId = ref<number | null>(null)
const error = ref<BranchPickerError | null>(null)
const signingOut = ref(false)

// Computed
const fullName = computed(() => {
  const employee = auth.session?.employee
  return employee ? pickLocalizedName(employee.fullName, employee.fullNameEn, locale.value) : ''
})

const status = computed<BranchPickerStatus>(() => {
  if (loading.value) return 'loading'
  if (!auth.session) return 'error'
  return selectingBranchId.value !== null ? 'selecting' : 'ready'
})

// Functions
async function onSelect(branchId: number) {
  error.value = null
  selectingBranchId.value = branchId
  try {
    await auth.selectBranch(branchId)
    // Stay 'selecting' until the route has changed.
    await navigateTo('/')
  } catch (e) {
    // A 401 was already handled by useApi (redirect to /login).
    selectingBranchId.value = null
    error.value = toProblem(e)?.code === 'BRANCH_NOT_ALLOWED' ? 'branch-not-allowed' : 'select-failed'
  }
}

async function onRetry() {
  loading.value = true
  auth.restoreSession()
  loading.value = false
  if (!auth.session && !auth.loadFailed) await navigateTo('/login', { replace: true })
}

async function onSignOut() {
  signingOut.value = true
  await auth.logout()
  await navigateTo('/login', { replace: true })
}
</script>
