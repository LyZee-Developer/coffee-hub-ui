<template>
  <div ref="root">
    <div class="mb-6">
      <h1
        ref="heading"
        tabindex="-1"
        class="text-2xl font-medium text-highlighted outline-none"
      >
        {{ t('setPassword.title') }}
      </h1>
      <p class="mt-1 text-sm text-muted">
        {{ t('setPassword.intro') }}
      </p>
    </div>

    <!-- Persistent live region so a banner inserted later is announced -->
    <div aria-live="polite">
      <UAlert
        v-if="banner === 'server-error'"
        role="alert"
        color="error"
        variant="subtle"
        icon="i-lucide-cloud-off"
        :title="t('setPassword.serverError')"
        class="mb-6 motion-safe:animate-fade-in"
      />
    </div>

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
          v-for="field in fields"
          :key="field.name"
          :label="field.label"
          :name="field.name"
          size="lg"
          eager-validation
        >
          <UInput
            v-model="state[field.name]"
            :name="field.name"
            :type="shown[field.name] ? 'text' : 'password'"
            variant="soft"
            size="lg"
            :placeholder="field.placeholder"
            :autocomplete="field.autocomplete"
            autocapitalize="none"
            spellcheck="false"
            :aria-describedby="field.name === 'newPassword' ? helperId : undefined"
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
                :icon="shown[field.name] ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                :aria-label="shown[field.name] ? t('setPassword.hide') : t('setPassword.show')"
                :aria-pressed="shown[field.name]"
                :disabled="busy"
                class="text-muted hover:bg-accented hover:text-default active:bg-accented"
                @click="shown[field.name] = !shown[field.name]"
              />
            </template>
          </UInput>

          <p
            v-if="field.name === 'newPassword'"
            :id="helperId"
            class="mt-1 text-caption text-muted"
          >
            {{ t('setPassword.helper') }}
          </p>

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
      </div>

      <UButton
        type="submit"
        color="primary"
        variant="solid"
        size="lg"
        block
        :label="status === 'submitting' ? t('setPassword.saving') : t('setPassword.save')"
        :loading="status === 'submitting'"
        :disabled="busy"
        :aria-busy="status === 'submitting' || undefined"
        class="mt-6 text-base"
      />
    </UForm>

    <div class="mt-6">
      <p
        v-if="email"
        class="truncate text-caption text-muted"
      >
        {{ t('setPassword.signedInAs', { email }) }}
      </p>
      <UButton
        type="button"
        color="neutral"
        variant="link"
        size="sm"
        :label="signingOut ? t('setPassword.signingOut') : t('setPassword.signOut')"
        :loading="signingOut"
        :disabled="status === 'submitting'"
        :aria-busy="signingOut || undefined"
        class="-ms-0.5 mt-1 px-0.5 text-caption font-medium text-link hover:text-link hover:underline active:text-link"
        @click="onSignOut"
      />
    </div>

    <p
      class="sr-only"
      aria-live="polite"
    >
      {{ liveStatus }}
    </p>
  </div>
</template>

<script lang="ts">
export type SetPasswordFormStatus = 'idle' | 'submitting'
export type SetPasswordFormBanner = 'server-error'

export interface SetPasswordFormValues {
  currentPassword: string
  newPassword: string
}

/** Server or preset errors per field: `current` (temporary), `next` (new), `confirm`. */
export interface SetPasswordFormErrors {
  current?: string
  next?: string
  confirm?: string
}

/** Translation keys (texts in i18n/locales/<code>/employees.json); show them with `t(key)`. */
export const setPasswordMessages = {
  currentRequired: 'setPassword.messages.currentRequired',
  currentWrong: 'setPassword.messages.currentWrong',
  nextRequired: 'setPassword.messages.nextRequired',
  nextTooShort: 'setPassword.messages.nextTooShort',
  nextTooLong: 'setPassword.messages.nextTooLong',
  nextSameAsCurrent: 'setPassword.messages.nextSameAsCurrent',
  confirmRequired: 'setPassword.messages.confirmRequired',
  confirmMismatch: 'setPassword.messages.confirmMismatch'
} as const
</script>

<script setup lang="ts">
// Imports
import type { FormError, FormErrorEvent, FormInputEvents, FormSubmitEvent } from '@nuxt/ui'

// Constants
const { t } = useI18n()

type FieldName = 'currentPassword' | 'newPassword' | 'confirmPassword'

interface FormState {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

interface FieldConfig {
  name: FieldName
  label: string
  placeholder: string
  autocomplete: 'current-password' | 'new-password'
}

const props = withDefaults(defineProps<{
  status?: SetPasswordFormStatus
  email?: string
  banner?: SetPasswordFormBanner | null
  errors?: SetPasswordFormErrors
  signingOut?: boolean
}>(), {
  status: 'idle',
  email: '',
  banner: null,
  errors: () => ({}),
  signingOut: false
})

const emit = defineEmits<{
  'submit': [values: SetPasswordFormValues]
  'sign-out': []
}>()

const ERROR_FIELDS: Record<keyof SetPasswordFormErrors, FieldName> = {
  current: 'currentPassword',
  next: 'newPassword',
  confirm: 'confirmPassword'
}

const helperId = useId()
const form = useTemplateRef('form')
const root = useTemplateRef('root')
const heading = useTemplateRef('heading')

// Hooks
// Focus the h1 on arrival, as on the shop picker (4.6).
onMounted(() => heading.value?.focus({ preventScroll: true }))

onBeforeUnmount(() => {
  state.currentPassword = ''
  state.newPassword = ''
  state.confirmPassword = ''
})

// Refs
const state = reactive<FormState>({ currentPassword: '', newPassword: '', confirmPassword: '' })
const shown = reactive<Record<FieldName, boolean>>({ currentPassword: false, newPassword: false, confirmPassword: false })
// Errors appear on submit; after a failed submit, fields re-validate as the user types (login pattern).
const attempted = ref(false)

// Computed
const fields = computed<FieldConfig[]>(() => [
  { name: 'currentPassword', label: t('setPassword.fields.currentLabel'), placeholder: t('setPassword.fields.currentPlaceholder'), autocomplete: 'current-password' },
  { name: 'newPassword', label: t('setPassword.fields.newLabel'), placeholder: t('setPassword.fields.newPlaceholder'), autocomplete: 'new-password' },
  { name: 'confirmPassword', label: t('setPassword.fields.confirmLabel'), placeholder: t('setPassword.fields.confirmPlaceholder'), autocomplete: 'new-password' }
])

const busy = computed(() => props.status !== 'idle' || props.signingOut)
const validateOn = computed<FormInputEvents[]>(() => (attempted.value ? ['input'] : []))
const liveStatus = computed(() => {
  if (props.status === 'submitting') return t('setPassword.savingAnnouncement')
  if (props.signingOut) return t('setPassword.signingOut')
  return ''
})

// Watchers
// Server errors (INVALID_CURRENT_PASSWORD, VALIDATION_FAILED) land on their fields; focus the first one.
watch(() => props.errors, async (errors) => {
  const list = (Object.keys(ERROR_FIELDS) as (keyof SetPasswordFormErrors)[])
    .filter(key => errors?.[key])
    .map(key => ({ name: ERROR_FIELDS[key], message: errors[key] as string }))
  if (!list.length) return
  attempted.value = true
  await nextTick()
  form.value?.setErrors(list)
  focusField(list[0]?.name)
}, { deep: true, immediate: true })

// Functions
function onSubmit(event: FormSubmitEvent<FormState>) {
  attempted.value = false
  // Passwords are never trimmed.
  emit('submit', { currentPassword: event.data.currentPassword, newPassword: event.data.newPassword })
}

async function onError(event: FormErrorEvent) {
  attempted.value = true
  // UForm keeps inputs disabled until its handler ends; focus once they're enabled again.
  await nextTick()
  focusField(event.errors[0]?.name)
}

function onSignOut() {
  if (props.signingOut) return
  emit('sign-out')
}

function validate(values: Partial<FormState>): FormError[] {
  const errors: FormError[] = []
  const current = values.currentPassword ?? ''
  const next = values.newPassword ?? ''
  const confirm = values.confirmPassword ?? ''

  if (!current) errors.push({ name: 'currentPassword', message: t(setPasswordMessages.currentRequired) })

  if (!next.trim()) errors.push({ name: 'newPassword', message: t(setPasswordMessages.nextRequired) })
  else if (next.length < 8) errors.push({ name: 'newPassword', message: t(setPasswordMessages.nextTooShort) })
  else if (next.length > 128) errors.push({ name: 'newPassword', message: t(setPasswordMessages.nextTooLong) })
  else if (current && next === current) errors.push({ name: 'newPassword', message: t(setPasswordMessages.nextSameAsCurrent) })

  if (!confirm) errors.push({ name: 'confirmPassword', message: t(setPasswordMessages.confirmRequired) })
  else if (next && confirm !== next) errors.push({ name: 'confirmPassword', message: t(setPasswordMessages.confirmMismatch) })

  return errors
}

function focusField(name: string | undefined) {
  if (!name) return
  root.value?.querySelector<HTMLInputElement>(`input[name="${name}"]`)?.focus()
}
</script>
