<!--
  Reset password dialog: one temporary password field, then a one-time reveal of that password.
  The typed/generated password stays in this component's own ref, is emitted once with `submit`, shown once
  in the "done" state, and cleared when the dialog closes or unmounts. The parent never needs to keep it.
  Presentational: props in, events out. Spec: docs/features/02-employee-management/ui-spec.md sections 4.3, 6.6.
-->
<template>
  <UModal
    :open="open"
    :title="isDone ? t('employees.resetPassword.doneTitle') : t('employees.resetPassword.title', { name: employeeName })"
    :description="isDone ? undefined : description"
    :dismissible="!isSubmitting"
    :close="isSubmitting ? false : { size: 'sm' }"
    :content="{ onOpenAutoFocus, onInteractOutside }"
    @update:open="value => emit('update:open', value)"
  >
    <template #body>
      <!-- One-time reveal -->
      <div v-if="isDone">
        <p
          ref="doneMessage"
          tabindex="-1"
          class="text-sm text-default outline-none"
        >
          {{ t('employees.resetPassword.doneMessage', { name: employeeName }) }}
        </p>
        <TemporaryPasswordReveal
          :password="password"
          :employee-name="employeeName"
          class="mt-4"
        />
      </div>

      <!-- Form -->
      <UForm
        v-else
        :id="formId"
        ref="form"
        :state="state"
        :validate="validate"
        :validate-on="validateOn"
        :disabled="isSubmitting"
        novalidate
        @submit="onSubmit"
        @error="onError"
      >
        <div aria-live="polite">
          <UAlert
            v-if="bannerError"
            role="alert"
            color="error"
            variant="subtle"
            icon="i-lucide-circle-alert"
            :title="bannerError"
            class="mb-4 motion-safe:animate-fade-in"
          />
        </div>

        <TemporaryPasswordField
          v-model="state.temporaryPassword"
          :label="t('employees.resetPassword.newPassword')"
          :error="error"
          :disabled="isSubmitting"
        />
      </UForm>
    </template>

    <template #footer>
      <UButton
        v-if="isDone"
        type="button"
        color="primary"
        size="lg"
        :label="t('employees.resetPassword.done')"
        class="justify-center text-base max-sm:w-full"
        @click="emit('update:open', false)"
      />
      <div
        v-else
        class="flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row"
      >
        <UButton
          type="button"
          color="neutral"
          variant="ghost"
          size="lg"
          :label="t('employees.resetPassword.cancel')"
          :disabled="isSubmitting"
          class="justify-center"
          @click="emit('update:open', false)"
        />
        <UButton
          type="submit"
          :form="formId"
          color="primary"
          size="lg"
          :label="isSubmitting ? t('employees.resetPassword.submitting') : t('employees.resetPassword.submit')"
          :loading="isSubmitting"
          :aria-busy="isSubmitting || undefined"
          :aria-disabled="isSubmitting || undefined"
          class="justify-center text-base"
          @click="onSubmitClick"
        />
      </div>
    </template>
  </UModal>
</template>

<script lang="ts">
export type ResetPasswordStatus = 'idle' | 'submitting' | 'done'
</script>

<script setup lang="ts">
// Imports
import type { FormError, FormErrorEvent, FormInputEvents, FormSubmitEvent } from '@nuxt/ui'
import TemporaryPasswordField from './TemporaryPasswordField.vue'
import TemporaryPasswordReveal from './TemporaryPasswordReveal.vue'

// Constants
const { t } = useI18n()

interface ResetState {
  temporaryPassword: string
}

const props = withDefaults(defineProps<{
  open: boolean
  employeeName: string
  status?: ResetPasswordStatus
  /** Server field error for the password (VALIDATION_FAILED on temporaryPassword). */
  error?: string
  /** Non-field error shown above the field (network / 5xx / no access). */
  bannerError?: string
}>(), {
  status: 'idle',
  error: undefined,
  bannerError: undefined
})

const emit = defineEmits<{
  'update:open': [value: boolean]
  'submit': [temporaryPassword: string]
}>()

const formId = useId()
const form = useTemplateRef('form')
const doneMessage = useTemplateRef('doneMessage')

// Hooks
onBeforeUnmount(clearSecrets)

// Refs
const state = reactive<ResetState>({ temporaryPassword: '' })
const attempted = ref(false)

// Computed
const isSubmitting = computed(() => props.status === 'submitting')
const isDone = computed(() => props.status === 'done')
const password = computed(() => state.temporaryPassword)
const validateOn = computed<FormInputEvents[]>(() => (attempted.value ? ['input'] : []))
const description = computed(() => t('employees.resetPassword.description', { name: props.employeeName }))

// Watchers
// Closing (Done, Cancel, Escape, close button) forgets the password.
watch(() => props.open, (isOpen) => {
  if (!isOpen) clearSecrets()
})

// The reveal replaces the form: move focus to its message so it is read first.
watch(doneMessage, (element) => {
  element?.focus({ preventScroll: true })
}, { flush: 'post' })

// Functions
function onSubmitClick(event: MouseEvent) {
  // aria-disabled keeps focus on the button while submitting; ignore repeat presses.
  if (isSubmitting.value) event.preventDefault()
}

function onSubmit(event: FormSubmitEvent<ResetState>) {
  attempted.value = false
  emit('submit', event.data.temporaryPassword)
}

async function onError(event: FormErrorEvent) {
  attempted.value = true
  await nextTick()
  const first = event.errors[0]
  const target = first?.id ? document.getElementById(first.id) : document.querySelector<HTMLInputElement>(`#${CSS.escape(formId)} input[name="temporaryPassword"]`)
  target?.focus()
}

function validate(values: Partial<ResetState>): FormError[] {
  const value = values.temporaryPassword ?? ''
  if (!value.trim()) return [{ name: 'temporaryPassword', message: t('employees.validation.passwordRequired') }]
  if (value.length < PASSWORD_MIN_LENGTH) return [{ name: 'temporaryPassword', message: t('employees.validation.passwordTooShort') }]
  // Counted in bytes, not characters (contract 3.9a).
  if (isPasswordTooLong(value)) return [{ name: 'temporaryPassword', message: t('employees.validation.passwordTooLong') }]
  return []
}

function onOpenAutoFocus(event: Event) {
  // First field, not the close button (4.3).
  event.preventDefault()
  void nextTick(() => {
    document.querySelector<HTMLInputElement>(`#${CSS.escape(formId)} input[name="temporaryPassword"]`)?.focus()
  })
}

function onInteractOutside(event: Event) {
  // Outside click never closes the one-time reveal (the password would be lost); Escape still does.
  if (isDone.value || isSubmitting.value) event.preventDefault()
}

function clearSecrets() {
  state.temporaryPassword = ''
  attempted.value = false
  form.value?.clear()
}
</script>
