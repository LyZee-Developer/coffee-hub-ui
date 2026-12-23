<!--
  /settings/password: the signed-in person changes their own password.
  Two ways (owner 2026-12-23):
  - "change": current password + new password twice;
  - "reset" (Forgot current password?): new password twice, without the current one.
  Both ask first with the shared ConfirmModal. Data path: this page -> store/auth -> services -> API.
  While contract 5.7 is not built, the store checks the current password by signing in again (see changeOwnPassword).
-->
<template>
  <main class="mx-auto flex w-full max-w-xl flex-col gap-6 py-2 sm:py-6">
    <div>
      <UButton
        to="/settings"
        color="neutral"
        variant="ghost"
        icon="i-lucide-arrow-left"
        :label="t('settings.backToSettings')"
        class="-ms-2.5"
      />

      <div class="mt-2 flex items-center gap-3">
        <span class="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <UIcon
            name="i-lucide-key-round"
            class="size-5"
            aria-hidden="true"
          />
        </span>
        <div class="min-w-0">
          <h1 class="text-2xl font-medium text-highlighted">
            {{ t('settings.password.title') }}
          </h1>
          <p class="text-sm text-muted">
            {{ t('settings.password.signedInAs', { username }) }}
          </p>
        </div>
      </div>
    </div>

    <UCard :ui="{ body: 'flex flex-col gap-5' }">
      <div class="flex items-start gap-3">
        <UIcon
          :name="mode === 'change' ? 'i-lucide-lock-keyhole' : 'i-lucide-rotate-ccw-key'"
          class="mt-0.5 size-5 shrink-0 text-muted"
          aria-hidden="true"
        />
        <div>
          <h2 class="font-medium text-highlighted">
            {{ mode === 'change' ? t('settings.password.changeTitle') : t('settings.password.resetTitle') }}
          </h2>
          <p class="mt-0.5 text-sm text-muted">
            {{ mode === 'change' ? t('settings.password.changeText') : t('settings.password.resetText') }}
          </p>
        </div>
      </div>

      <UAlert
        v-if="banner"
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        :title="banner"
      />

      <UForm
        ref="form"
        :state="state"
        :validate="validate"
        :validate-on="validateOn"
        class="flex flex-col gap-4"
        @submit="onSubmit"
        @error="attempted = true"
      >
        <UFormField
          v-if="mode === 'change'"
          name="currentPassword"
          :label="t('settings.password.fields.current')"
          required
          eager-validation
        >
          <template #hint>
            <UButton
              type="button"
              color="primary"
              variant="link"
              size="xs"
              :label="t('settings.password.forgot')"
              class="p-0"
              @click="switchMode('reset')"
            />
          </template>
          <PasswordInput
            v-model="state.currentPassword"
            autocomplete="current-password"
            :placeholder="t('settings.password.placeholders.current')"
            :disabled="saving"
          />
        </UFormField>

        <UFormField
          v-if="mode === 'reset'"
          name="defaultPassword"
          :label="t('settings.password.fields.default')"
          :help="t('settings.password.defaultHelp')"
          required
          eager-validation
        >
          <PasswordInput
            v-model="state.defaultPassword"
            autocomplete="off"
            :placeholder="t('settings.password.placeholders.default')"
            :disabled="saving"
          />
        </UFormField>

        <UFormField
          name="newPassword"
          :label="t('settings.password.fields.new')"
          required
          eager-validation
        >
          <PasswordInput
            v-model="state.newPassword"
            autocomplete="new-password"
            :placeholder="t('settings.password.placeholders.new')"
            :disabled="saving"
          />
        </UFormField>

        <UFormField
          name="confirmPassword"
          :label="t('settings.password.fields.confirm')"
          required
          eager-validation
        >
          <PasswordInput
            v-model="state.confirmPassword"
            autocomplete="new-password"
            :placeholder="t('settings.password.placeholders.confirm')"
            :disabled="saving"
          />
        </UFormField>

        <!-- Live checklist, so people see the rules before they press the button. -->
        <ul
          class="flex flex-col gap-1.5 rounded-lg bg-elevated/50 px-3 py-2.5 text-sm"
          :aria-label="t('settings.password.rules.title')"
        >
          <li
            v-for="rule in rules"
            :key="rule.label"
            :class="['flex items-center gap-2', rule.isMet ? 'text-success' : 'text-muted']"
          >
            <UIcon
              :name="rule.isMet ? 'i-lucide-circle-check' : 'i-lucide-circle'"
              class="size-4 shrink-0"
              aria-hidden="true"
            />
            {{ rule.label }}
          </li>
        </ul>

        <div class="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <UButton
            v-if="mode === 'reset'"
            type="button"
            color="neutral"
            variant="ghost"
            icon="i-lucide-arrow-left"
            :label="t('settings.password.remember')"
            :disabled="saving"
            class="justify-center"
            @click="switchMode('change')"
          />
          <span v-else />
          <UButton
            type="submit"
            :color="mode === 'change' ? 'primary' : 'warning'"
            :icon="mode === 'change' ? 'i-lucide-check' : 'i-lucide-rotate-ccw-key'"
            :label="mode === 'change' ? t('settings.password.submitChange') : t('settings.password.submitReset')"
            :loading="saving"
            class="justify-center"
          />
        </div>
      </UForm>
    </UCard>

    <ConfirmModal
      v-model:open="confirmOpen"
      :status="mode === 'change' ? 'info' : 'warning'"
      :icon="mode === 'change' ? 'i-lucide-key-round' : 'i-lucide-rotate-ccw-key'"
      :title="mode === 'change' ? t('settings.password.confirm.changeTitle') : t('settings.password.confirm.resetTitle')"
      :description="mode === 'change' ? t('settings.password.confirm.changeText') : t('settings.password.confirm.resetText')"
      :confirm-label="mode === 'change' ? t('settings.password.confirm.changeButton') : t('settings.password.confirm.resetButton')"
      :loading="saving"
      @confirm="onConfirm"
    />
  </main>
</template>

<script setup lang="ts">
// Imports
import type { FormError, FormInputEvents } from '@nuxt/ui'
import ConfirmModal from '~/components/common/ConfirmModal.vue'
import PasswordInput from '~/components/settings/PasswordInput.vue'
import { RESET_DEFAULT_PASSWORD } from '~/constant/PasswordConstant'
import { useAuthStore } from '~/store/auth'
import { isSameAsUsername, newPasswordProblem, PASSWORD_MIN_LENGTH } from '~/utils/PasswordRulesUtils'
import type { NewPasswordProblem } from '~/utils/PasswordRulesUtils'
import { passwordSaveErrorKeys } from '~/utils/PasswordErrorUtils'

// Constants
type PasswordMode = 'change' | 'reset'

interface PasswordFormValues {
  currentPassword: string
  /** Reset only: the fixed word RESET_DEFAULT_PASSWORD, typed to show the reset is on purpose. */
  defaultPassword: string
  newPassword: string
  confirmPassword: string
}

const { t } = useI18n()
const auth = useAuthStore()
const toast = useToast()
const form = useTemplateRef('form')

useHead({ title: () => t('pageTitle', { page: t('settings.password.title') }) })

const SUCCESS_TOAST_MS = 4000

/** Message key for each reason a new password is refused. */
const NEW_PASSWORD_MESSAGE_KEYS: Record<NewPasswordProblem, string> = {
  required: 'settings.password.errors.newRequired',
  tooShort: 'settings.password.errors.tooShort',
  tooLong: 'settings.password.errors.tooLong',
  tooManyBytes: 'settings.password.errors.tooManyBytes',
  sameAsUsername: 'settings.password.errors.sameAsUsername'
}

// Refs
const mode = ref<PasswordMode>('change')
const state = reactive<PasswordFormValues>(emptyValues())
const confirmOpen = ref(false)
const saving = ref(false)
const banner = ref<string | null>(null)
// Errors appear on the first press of the button; after that each box re-checks as the person types (like LoginForm).
const attempted = ref(false)

// Computed
const validateOn = computed<FormInputEvents[]>(() => (attempted.value ? ['input'] : []))

const username = computed(() => auth.session?.employee.username ?? '')

const rules = computed(() => [
  {
    label: t('settings.password.rules.minLength', { count: PASSWORD_MIN_LENGTH }),
    isMet: state.newPassword.length >= PASSWORD_MIN_LENGTH
  },
  {
    label: t('settings.password.rules.notUsername'),
    isMet: state.newPassword !== '' && !isSameAsUsername(state.newPassword, username.value)
  },
  {
    label: t('settings.password.rules.matches'),
    isMet: state.newPassword !== '' && state.newPassword === state.confirmPassword
  }
])

// Functions
/** The form is valid: ask first, then save in onConfirm. */
function onSubmit() {
  attempted.value = true
  banner.value = null
  confirmOpen.value = true
}

async function onConfirm() {
  saving.value = true
  try {
    if (mode.value === 'change') {
      await auth.changeOwnPassword(state.currentPassword, state.newPassword)
    } else {
      await auth.resetOwnPassword(state.newPassword)
    }
    showSuccess()
  } catch (error) {
    showSaveError(error)
  } finally {
    saving.value = false
    confirmOpen.value = false
  }
}

/** Moves between "change with the current password" and "reset without it", starting from an empty form. */
function switchMode(nextMode: PasswordMode) {
  mode.value = nextMode
  resetForm()
}

function showSuccess() {
  const title = mode.value === 'change' ? t('settings.password.toast.changed') : t('settings.password.toast.reset')
  toast.add({ title, color: 'success', icon: 'i-lucide-circle-check', duration: SUCCESS_TOAST_MS })
  mode.value = 'change'
  resetForm()
}

function showSaveError(error: unknown) {
  const keys = passwordSaveErrorKeys(toProblem(error))
  banner.value = keys.bannerKey ? t(keys.bannerKey) : null
  form.value?.setErrors(keys.fields.map(field => ({ name: field.name, message: t(field.messageKey) })))
}

function resetForm() {
  Object.assign(state, emptyValues())
  banner.value = null
  attempted.value = false
  form.value?.clear()
}

function validate(values: Partial<PasswordFormValues>): FormError[] {
  const errors: FormError[] = []
  const currentPassword = values.currentPassword ?? ''
  const defaultPassword = values.defaultPassword ?? ''
  const newPassword = values.newPassword ?? ''
  const confirmPassword = values.confirmPassword ?? ''

  if (mode.value === 'change' && currentPassword === '') {
    errors.push({ name: 'currentPassword', message: t('settings.password.errors.currentRequired') })
  }

  if (mode.value === 'reset') {
    const defaultError = defaultPasswordErrorKey(defaultPassword)
    if (defaultError) errors.push({ name: 'defaultPassword', message: t(defaultError) })
  }

  const problem = newPasswordProblem(newPassword, username.value)
  if (problem) {
    errors.push({ name: 'newPassword', message: t(NEW_PASSWORD_MESSAGE_KEYS[problem]) })
  } else if (mode.value === 'change' && newPassword === currentPassword) {
    errors.push({ name: 'newPassword', message: t('settings.password.errors.sameAsCurrent') })
  } else if (newPassword === RESET_DEFAULT_PASSWORD) {
    errors.push({ name: 'newPassword', message: t('settings.password.errors.sameAsDefault') })
  }

  if (confirmPassword === '') {
    errors.push({ name: 'confirmPassword', message: t('settings.password.errors.confirmRequired') })
  } else if (confirmPassword !== newPassword) {
    errors.push({ name: 'confirmPassword', message: t('settings.password.errors.mismatch') })
  }

  return errors
}

/** Message key when the typed default password is missing or wrong (exact match, letter case counts), else null. */
function defaultPasswordErrorKey(defaultPassword: string): string | null {
  if (defaultPassword === '') return 'settings.password.errors.defaultRequired'
  if (defaultPassword !== RESET_DEFAULT_PASSWORD) return 'settings.password.errors.defaultWrong'
  return null
}

function emptyValues(): PasswordFormValues {
  return { currentPassword: '', defaultPassword: '', newPassword: '', confirmPassword: '' }
}
</script>
