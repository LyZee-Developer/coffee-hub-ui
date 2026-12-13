<!--
  Sign-in panel content: heading, banner, Google button, email/password form.
  Presentational: props in, events out. No API calls, no store.
  Spec: docs/features/01-authentication/ui-spec.md sections 3-10 and part B (B2).

  After a failed sign-in the parent sets `status` back to 'idle', sets `banner`, then calls the
  exposed `resetAfterFailure(banner)` through a template ref. It applies ui-spec B2.2: clears the
  password for wrong-credentials / account-locked / account-disabled, and moves focus to the
  password field (wrong-credentials) or the Sign in button (the others).
-->
<template>
  <div ref="root">
    <div class="mb-6">
      <h1
        ref="heading"
        tabindex="-1"
        class="text-2xl font-medium text-highlighted outline-none"
      >
        Sign in to Coffee Hub
      </h1>
      <p class="mt-1 text-sm text-muted">
        Use the email your shop owner set up for you.
      </p>
    </div>

    <!-- Persistent live region so a banner inserted later is announced.
         Errors use role="alert"; info notices use role="status" so they don't interrupt (ui-spec B11). -->
    <div aria-live="polite">
      <UAlert
        v-if="bannerView"
        :role="bannerView.color === 'error' ? 'alert' : 'status'"
        :color="bannerView.color"
        variant="subtle"
        :icon="bannerView.icon"
        :title="bannerView.message"
        class="mb-6 motion-safe:animate-fade-in"
      />
    </div>

    <UButton
      type="button"
      color="neutral"
      variant="outline"
      size="lg"
      block
      label="Continue with Google"
      :disabled="busy"
      :aria-busy="status === 'google-submitting' || undefined"
      @click="emit('google')"
    >
      <template #leading>
        <UIcon
          v-if="status === 'google-submitting'"
          name="i-lucide-loader-circle"
          class="size-4.5 shrink-0 text-muted motion-safe:animate-spin"
        />
        <GoogleLogo
          v-else
          class="size-4.5 shrink-0"
        />
      </template>
    </UButton>

    <USeparator
      label="or"
      class="my-5"
    />

    <UForm
      ref="form"
      :state="state"
      :validate="validate"
      :validate-on="validateOn"
      :disabled="busy"
      novalidate
      @submit="onSubmit"
      @error="onError"
    >
      <div class="flex flex-col gap-4">
        <UFormField
          label="Email"
          name="email"
          size="lg"
          eager-validation
        >
          <UInput
            v-model="state.email"
            type="email"
            variant="soft"
            size="lg"
            placeholder="name@example.com"
            autocomplete="email"
            inputmode="email"
            autocapitalize="none"
            spellcheck="false"
            class="w-full"
            :ui="{ base: 'sm:text-sm/5' }"
          />

          <template #error="{ error }">
            <span
              v-if="typeof error === 'string' && error"
              class="flex items-start gap-1 motion-safe:animate-fade-in"
            >
              <UIcon
                name="i-lucide-circle-alert"
                class="mt-px size-3.5 shrink-0"
              />
              {{ error }}
            </span>
          </template>
        </UFormField>

        <div>
          <UFormField
            label="Password"
            name="password"
            size="lg"
            eager-validation
          >
            <UInput
              v-model="state.password"
              :type="showPassword ? 'text' : 'password'"
              variant="soft"
              size="lg"
              placeholder="Enter your password"
              autocomplete="current-password"
              class="w-full"
              :ui="{ base: 'sm:text-sm/5', trailing: 'pe-1' }"
            >
              <template #trailing>
                <UButton
                  type="button"
                  color="neutral"
                  variant="ghost"
                  size="sm"
                  square
                  :icon="showPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                  :aria-label="showPassword ? 'Hide password' : 'Show password'"
                  :aria-pressed="showPassword"
                  :disabled="busy"
                  class="text-muted hover:bg-accented hover:text-default active:bg-accented"
                  @click="showPassword = !showPassword"
                />
              </template>
            </UInput>

            <template #error="{ error }">
              <span
                v-if="typeof error === 'string' && error"
                class="flex items-start gap-1 motion-safe:animate-fade-in"
              >
                <UIcon
                  name="i-lucide-circle-alert"
                  class="mt-px size-3.5 shrink-0"
                />
                {{ error }}
              </span>
            </template>
          </UFormField>

          <div class="mt-2 flex justify-end">
            <!-- TODO(frontend-developer): point to the forgot-password page once part B defines it (requirements Q3). -->
            <ULink
              to="#"
              raw
              class="rounded-sm text-caption font-medium text-link underline-offset-2 hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Forgot password?
            </ULink>
          </div>
        </div>
      </div>

      <UButton
        type="submit"
        color="primary"
        variant="solid"
        size="lg"
        block
        :label="status === 'submitting' ? 'Signing in' : 'Sign in'"
        :loading="status === 'submitting'"
        :disabled="busy"
        :aria-busy="status === 'submitting' || undefined"
        class="mt-6 text-base"
      />
    </UForm>

    <p class="mt-6 text-caption text-muted">
      New staff? Ask your shop owner to add you.
    </p>

    <p
      class="sr-only"
      aria-live="polite"
    >
      {{ liveStatus }}
    </p>
  </div>
</template>

<script lang="ts">
import type { FormError, FormErrorEvent, FormInputEvents, FormSubmitEvent } from '@nuxt/ui'

export type LoginFormStatus = 'idle' | 'submitting' | 'google-submitting'

/**
 * Banner keys (ui-spec B2.1). `google-not-linked` is not reachable in part B; kept for part C.
 * `google-soon` and `session-ended` are info notices; the rest are errors.
 */
export type LoginFormBanner
  = | 'wrong-credentials'
    | 'account-locked'
    | 'account-disabled'
    | 'server-error'
    | 'google-soon'
    | 'session-ended'
    | 'google-not-linked'

export interface LoginFormValues {
  email: string
  password: string
}

export interface LoginFormFieldErrors {
  email?: string
  password?: string
}

/** Copy from ui-spec section 10, shared with the page's dev preview. */
export const loginFormMessages = {
  emailRequired: 'Enter your email.',
  emailInvalid: 'Enter a valid email address.',
  passwordRequired: 'Enter your password.'
} as const
</script>

<script setup lang="ts">
// Constants
interface BannerConfig {
  color: 'error' | 'info'
  icon: string
  message: string
}

interface FailureRule {
  clearPassword: boolean
  focus: 'password' | 'submit'
}

const props = withDefaults(defineProps<{
  status?: LoginFormStatus
  /** Supports `v-model:banner`: typing clears the `google-soon` notice (ui-spec B2.3). */
  banner?: LoginFormBanner | null
  /** `Problem.lockedUntil` (ISO-8601 UTC) for `account-locked`. Without it the no-time copy is shown. */
  lockedUntil?: string | null
  initialEmail?: string
  initialPassword?: string
  initialShowPassword?: boolean
  initialErrors?: LoginFormFieldErrors
}>(), {
  status: 'idle',
  banner: null,
  lockedUntil: null,
  initialEmail: '',
  initialPassword: '',
  initialShowPassword: false,
  initialErrors: () => ({})
})

const emit = defineEmits<{
  'submit': [values: LoginFormValues]
  'google': []
  'update:banner': [banner: LoginFormBanner | null]
}>()

defineExpose({ resetAfterFailure })

const BANNERS: Record<LoginFormBanner, BannerConfig> = {
  'wrong-credentials': {
    color: 'error',
    icon: 'i-lucide-circle-alert',
    message: 'Incorrect email or password. Check them and try again.'
  },
  'account-locked': {
    color: 'error',
    icon: 'i-lucide-lock',
    // Fallback only; with a lock end time the message is built in `bannerView`.
    message: 'Too many failed attempts. This account is locked for 15 minutes. Try again later.'
  },
  'account-disabled': {
    color: 'error',
    icon: 'i-lucide-user-x',
    message: 'This account can\'t sign in right now. Ask your shop owner.'
  },
  'server-error': {
    color: 'error',
    icon: 'i-lucide-cloud-off',
    message: 'We couldn\'t sign you in. Check your connection and try again in a moment.'
  },
  'google-soon': {
    color: 'info',
    icon: 'i-lucide-info',
    message: 'Google sign-in is coming soon. Use your email and password.'
  },
  'session-ended': {
    color: 'info',
    icon: 'i-lucide-info',
    message: 'Your session ended. Sign in again.'
  },
  'google-not-linked': {
    color: 'error',
    icon: 'i-lucide-circle-alert',
    message: 'This Google account isn\'t linked to a Coffee Hub user. Ask your shop owner to add you.'
  }
}

// What happens to the fields after a failed attempt (ui-spec B2.2). Banners not listed change nothing.
const FAILURE_RULES: Partial<Record<LoginFormBanner, FailureRule>> = {
  'wrong-credentials': { clearPassword: true, focus: 'password' },
  'account-locked': { clearPassword: true, focus: 'submit' },
  'account-disabled': { clearPassword: true, focus: 'submit' },
  'server-error': { clearPassword: false, focus: 'submit' }
}

// Simple something@something.tld check; the server decides the rest (part B).
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const form = useTemplateRef('form')
const root = useTemplateRef('root')
const heading = useTemplateRef('heading')

// Hooks
// Dev preview of the error states without a submit (ui-spec 3.5).
onMounted(() => {
  const preset = (Object.keys(props.initialErrors) as (keyof LoginFormFieldErrors)[])
    .filter(name => props.initialErrors[name])
    .map(name => ({ name, message: props.initialErrors[name] as string }))

  if (preset.length) {
    attempted.value = true
    form.value?.setErrors(preset)
  }
})

// Refs
const state = reactive<LoginFormValues>({
  email: props.initialEmail,
  password: props.initialPassword
})
const showPassword = ref(props.initialShowPassword)

// Errors appear on submit only. After the first failed submit, fields re-validate as the user
// types, so a message clears as soon as it is fixed (ui-spec 4.2, "Validation timing").
const attempted = ref(false)

// Computed
const validateOn = computed<FormInputEvents[]>(() => (attempted.value ? ['input'] : []))
const busy = computed(() => props.status !== 'idle')
const bannerView = computed<BannerConfig | null>(() => {
  if (!props.banner) return null
  const config = BANNERS[props.banner]
  const lockEnd = props.banner === 'account-locked' ? formatLockEnd(props.lockedUntil) : null
  return lockEnd
    ? { ...config, message: `Too many failed attempts. This account is locked until ${lockEnd}. Try again then.` }
    : config
})
const liveStatus = computed(() => {
  if (props.status === 'submitting') return 'Signing in'
  if (props.status === 'google-submitting') return 'Signing in with Google'
  return ''
})

// Watchers
// Disabling the pressed button during loading drops keyboard focus to <body>.
// Move it to the heading instead so keyboard and screen-reader users keep their place (ui-spec 9).
watch(busy, async (isBusy) => {
  if (!isBusy) return
  const active = document.activeElement
  const hadFocus = active instanceof HTMLElement && !!root.value?.contains(active)
  await nextTick()
  const now = document.activeElement
  const lost = !now || now === document.body || (now instanceof HTMLButtonElement && now.disabled) || (now instanceof HTMLInputElement && now.disabled)
  if (hadFocus && lost) {
    heading.value?.focus()
  }
})

// Typing in either field clears the "Google sign-in is coming soon" notice (ui-spec B2.3).
watch(() => [state.email, state.password], () => {
  if (props.banner === 'google-soon') emit('update:banner', null)
})

// Functions
function onSubmit(event: FormSubmitEvent<LoginFormValues>) {
  attempted.value = false
  emit('submit', { email: event.data.email.trim(), password: event.data.password })
}

async function onError(event: FormErrorEvent) {
  attempted.value = true
  // Errors from `validate` carry the field name but not always the input id, so look up by name.
  const first = event.errors[0]
  const target = first?.id
    ? document.getElementById(first.id)
    : root.value?.querySelector<HTMLInputElement>(`input[name="${first?.name}"]`)
  // UForm keeps its inputs disabled until the submit handler finishes; focus once they're enabled again.
  await nextTick()
  target?.focus()
}

function validate(values: Partial<LoginFormValues>): FormError[] {
  const errors: FormError[] = []
  const email = values.email?.trim() ?? ''

  if (!email) {
    errors.push({ name: 'email', message: loginFormMessages.emailRequired })
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.push({ name: 'email', message: loginFormMessages.emailInvalid })
  }

  if (!values.password) {
    errors.push({ name: 'password', message: loginFormMessages.passwordRequired })
  }

  return errors
}

/**
 * Exposed. Call after a failed sign-in, once `status` is back to 'idle' and `banner` is set.
 * Clears the password and moves focus per ui-spec B2.2. No "required" error appears for the
 * cleared field; validation runs again on the next submit.
 */
async function resetAfterFailure(reason: LoginFormBanner) {
  const rule = FAILURE_RULES[reason]
  if (!rule) return

  if (rule.clearPassword) {
    state.password = ''
    form.value?.clear('password')
  }

  // Wait until the inputs are enabled again before moving focus.
  await nextTick()
  const target = rule.focus === 'password'
    ? root.value?.querySelector<HTMLInputElement>('input[name="password"]')
    : root.value?.querySelector<HTMLButtonElement>('button[type="submit"]')
  target?.focus()
}

/** Lock end as local HH:mm (24h until design-system Q7 decides), with a short date if it isn't today. */
function formatLockEnd(iso: string | null): string | null {
  if (!iso) return null
  const end = new Date(iso)
  if (Number.isNaN(end.getTime())) return null

  const time = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(end)
  if (end.toDateString() === new Date().toDateString()) return time

  const day = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' }).format(end)
  return `${day}, ${time}`
}
</script>
