<!--
  /login: Feature 1. Visual layer only; nothing is connected to the backend yet.
  Spec: docs/features/01-authentication/ui-spec.md (part A, and part B section B2)
-->
<template>
  <LoginForm
    :key="previewName"
    ref="loginForm"
    v-model:banner="banner"
    :status="status"
    :locked-until="lockedUntil"
    :initial-email="preview.email"
    :initial-password="preview.password"
    :initial-show-password="preview.showPassword"
    :initial-errors="preview.errors"
    @submit="onSubmit"
    @google="onGoogle"
  />
</template>

<script setup lang="ts">
// Imports
import { loginFormMessages } from '~/components/LoginForm.vue'
import type { LoginFormBanner, LoginFormFieldErrors, LoginFormStatus, LoginFormValues } from '~/components/LoginForm.vue'

// Constants
interface PreviewState {
  status: LoginFormStatus
  banner: LoginFormBanner | null
  lockedUntil: string | null
  email: string
  password: string
  showPassword: boolean
  errors: LoginFormFieldErrors
}

definePageMeta({ layout: 'auth' })

useHead({ title: 'Sign in - Coffee Hub' })

const DEFAULT_PREVIEW: PreviewState = {
  status: 'idle',
  banner: null,
  lockedUntil: null,
  email: '',
  password: '',
  showPassword: false,
  errors: {}
}

// Dev-only state previews, opened with /login?state=<name> (ui-spec 3.5 and B2.6).
// `import.meta.dev` is false in production builds, so the table is dropped and ?state= is ignored.
// Values are obviously fake placeholders, not credentials.
const PREVIEWS: Record<string, Partial<PreviewState>> = import.meta.dev
  ? {
      'default': {},
      'errors': {
        errors: { email: loginFormMessages.emailRequired, password: loginFormMessages.passwordRequired }
      },
      'invalid-email': {
        email: 'sokha@shop',
        password: '********',
        errors: { email: loginFormMessages.emailInvalid }
      },
      'loading': { status: 'submitting', email: 'sokha@example.com', password: '********' },
      'google-loading': { status: 'google-submitting' },
      // Password empty: after a wrong password the field is cleared (B2.2)
      'wrong-credentials': { banner: 'wrong-credentials', email: 'sokha@example.com' },
      'google-not-linked': { banner: 'google-not-linked' },
      'password-visible': { showPassword: true, email: 'sokha@example.com', password: '********' },
      // Preview only: a lock end a few minutes from now. Real code shows the server's `lockedUntil` as is.
      'account-locked': {
        banner: 'account-locked',
        lockedUntil: new Date(Date.now() + 12 * 60_000).toISOString(),
        email: 'sokha@example.com'
      },
      'account-locked-no-time': { banner: 'account-locked', email: 'sokha@example.com' },
      'account-disabled': { banner: 'account-disabled', email: 'sokha@example.com' },
      'server-error': { banner: 'server-error', email: 'sokha@example.com', password: '********' },
      'google-soon': { banner: 'google-soon' },
      'session-ended': { banner: 'session-ended' }
    }
  : {}

// Dev only: preview banners that a submit can produce
const PREVIEW_FAILURES: LoginFormBanner[] = ['wrong-credentials', 'account-locked', 'account-disabled', 'server-error']

const route = useRoute()
const loginForm = useTemplateRef('loginForm')

// Dev only: timer for the fake loading transition (see previewSubmit)
let previewTimer: ReturnType<typeof setTimeout> | undefined

// Hooks
onBeforeUnmount(() => clearTimeout(previewTimer))

// Refs
const status = ref<LoginFormStatus>('idle')
const banner = ref<LoginFormBanner | null>(null)
const lockedUntil = ref<string | null>(null)

// Computed
const previewName = computed(() => {
  if (!import.meta.dev) return 'default'
  const requested = route.query.state
  return typeof requested === 'string' && Object.hasOwn(PREVIEWS, requested) ? requested : 'default'
})

const preview = computed<PreviewState>(() => ({ ...DEFAULT_PREVIEW, ...PREVIEWS[previewName.value] }))

// Watchers
watch(preview, (value) => {
  status.value = value.status
  banner.value = value.banner
  lockedUntil.value = value.lockedUntil
}, { immediate: true })

// TODO(frontend-developer): session expiry (B5). Read `?reason=session-ended` (or a store flag) once,
// set banner 'session-ended', then remove the query with a route replace so a refresh doesn't repeat it.

// Functions
function onSubmit(_values: LoginFormValues) {
  banner.value = null
  lockedUntil.value = null
  // TODO(frontend-developer): Feature 1 part B. POST `_values` to /api/v1/auth/login through useApi() with
  // status 'submitting'. On 2xx keep 'submitting' until the route changes (B2.4). On a Problem, map `code` to
  // a banner (INVALID_CREDENTIALS -> 'wrong-credentials', ACCOUNT_LOCKED -> 'account-locked' with
  // `lockedUntil` = problem.lockedUntil, ACCOUNT_DISABLED -> 'account-disabled', network/5xx/anything else ->
  // 'server-error'), set status 'idle', then call `loginForm.value?.resetAfterFailure(banner)` (B2.2).
  if (import.meta.dev) previewSubmit()
}

// Part B behaviour in dev and production (B2.3): no loading, no request, just the info notice.
// Pressing again leaves the same notice in place.
function onGoogle() {
  lockedUntil.value = null
  banner.value = 'google-soon'
}

// Dev only: show the loading transition for about a second. On a failure preview (for example
// ?state=wrong-credentials) the same failure comes back, so the B2.2 clear-and-focus can be tried;
// otherwise the form returns to the default state.
function previewSubmit() {
  status.value = 'submitting'
  clearTimeout(previewTimer)
  previewTimer = setTimeout(() => {
    status.value = 'idle'
    const failure = preview.value.banner
    if (failure && PREVIEW_FAILURES.includes(failure)) {
      banner.value = failure
      lockedUntil.value = preview.value.lockedUntil
      loginForm.value?.resetAfterFailure(failure)
    }
  }, 1000)
}
</script>
