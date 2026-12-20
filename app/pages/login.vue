<template>
  <LoginForm
    ref="loginForm"
    v-model:banner="banner"
    :status="status"
    :locked-until="lockedUntil"
    @submit="onSubmit"
    @google="onGoogle"
  />
</template>

<script setup lang="ts">
// Imports
import { useAuthStore } from '~/store/auth'
import type { LoginFormBanner, LoginFormValues } from '~/components/LoginForm.vue'

// Constants
definePageMeta({ layout: 'auth' })

const { t } = useI18n()

useHead({ title: () => t('pageTitle', { page: t('login.signIn') }) })

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const loginForm = useTemplateRef('loginForm')

// Refs
const status = ref<'idle' | 'submitting' | 'google-submitting'>('idle')
const banner = ref<LoginFormBanner | null>(null)
const lockedUntil = ref<string | null>(null)

// Session expiry (B5): read `?reason=session-ended` once, then drop it so a refresh doesn't repeat it.
if (route.query.reason === 'session-ended') {
  banner.value = 'session-ended'
  const { reason: _reason, ...rest } = route.query
  void router.replace({ query: rest })
}

// Functions
async function onSubmit(values: LoginFormValues) {
  banner.value = null
  lockedUntil.value = null
  status.value = 'submitting'
  try {
    await auth.login({ username: values.username, password: values.password })
    // Owner's choice (2026-12-13): every sign-in lands on /employees. The route guard sends anyone who
    // isn't an owner on to / (or /select-branch without a current branch). Stay 'submitting' until the
    // route changes (B2.4).
    await navigateTo(AFTER_LOGIN_PATH, { replace: true })
  } catch (error) {
    const failure = toBanner(error)
    status.value = 'idle'
    banner.value = failure
    if (failure === 'account-locked') lockedUntil.value = toProblem(error)?.lockedUntil ?? null
    await loginForm.value?.resetAfterFailure(failure)
  }
}

// Part B (B2.3): no loading, no request, just the info notice.
function onGoogle() {
  lockedUntil.value = null
  banner.value = 'google-soon'
}

function toBanner(error: unknown): LoginFormBanner {
  switch (toProblem(error)?.code) {
    case 'INVALID_CREDENTIALS': return 'wrong-credentials'
    case 'ACCOUNT_LOCKED': return 'account-locked'
    case 'ACCOUNT_DISABLED': return 'account-disabled'
    default: return 'server-error'
  }
}
</script>
