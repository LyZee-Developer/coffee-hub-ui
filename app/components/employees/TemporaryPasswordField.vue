<!--
  Temporary password input for "Add employee" and "Reset password": masked by default, show/hide,
  Copy, and a Generate button that fills a random 12-character password and reveals it.
  Must sit inside a UForm: the UFormField `name` carries the form's validation error.
  The value lives only in the parent's v-model ref. It is never logged, stored or put in a live region.
  Presentational: v-model in/out. Spec: docs/features/02-employee-management/ui-spec.md sections 4.2, 4.3, 6.5.
-->
<template>
  <UFormField
    :label="label"
    :name="name"
    :error="error || undefined"
    size="lg"
    eager-validation
  >
    <template
      v-if="showGenerate"
      #hint
    >
      <UButton
        type="button"
        color="neutral"
        variant="ghost"
        size="xs"
        :label="t('employees.passwordField.generate')"
        :disabled="disabled"
        class="-my-1 -me-1.5 text-caption font-medium text-default"
        @click="onGenerate"
      />
    </template>

    <UInput
      :model-value="modelValue"
      :name="name"
      :type="revealed ? 'text' : 'password'"
      variant="soft"
      size="lg"
      autocomplete="new-password"
      autocapitalize="none"
      spellcheck="false"
      :disabled="disabled"
      :aria-describedby="helperText ? helperId : undefined"
      class="w-full"
      :ui="{ base: `sm:text-sm/5 ${modelValue ? 'pe-17' : 'pe-10'}`, trailing: 'gap-0.5 pe-1' }"
      @update:model-value="value => emit('update:modelValue', String(value ?? ''))"
    >
      <template #trailing>
        <UButton
          v-if="modelValue"
          type="button"
          color="neutral"
          variant="ghost"
          size="sm"
          square
          :icon="copied ? 'i-lucide-check' : 'i-lucide-copy'"
          :aria-label="t('employees.passwordField.copy')"
          :disabled="disabled"
          class="text-muted hover:bg-accented hover:text-default active:bg-accented"
          @click="onCopy"
        />
        <UButton
          type="button"
          color="neutral"
          variant="ghost"
          size="sm"
          square
          :icon="revealed ? 'i-lucide-eye-off' : 'i-lucide-eye'"
          :aria-label="revealed ? t('employees.passwordField.hide') : t('employees.passwordField.show')"
          :aria-pressed="revealed"
          :disabled="disabled"
          class="text-muted hover:bg-accented hover:text-default active:bg-accented"
          @click="revealed = !revealed"
        />
      </template>
    </UInput>

    <p
      v-if="helperText"
      :id="helperId"
      class="mt-1 text-caption text-muted"
    >
      {{ helperText }}
    </p>

    <template #error="{ error: message }">
      <span
        v-if="typeof message === 'string' && message"
        class="flex items-start gap-1 motion-safe:animate-fade-in"
      >
        <UIcon
          name="i-lucide-circle-alert"
          class="mt-px size-3.5 shrink-0"
        />
        {{ message }}
      </span>
    </template>

    <!-- Announces what happened, never the password itself -->
    <p
      class="sr-only"
      aria-live="polite"
    >
      {{ status }}
    </p>
  </UFormField>
</template>

<script setup lang="ts">
// Constants
const { t } = useI18n()

const props = withDefaults(defineProps<{
  modelValue: string
  label: string
  /** Form field name, so UForm errors and "focus the first invalid field" find it. */
  name?: string
  /** Error set from outside the form's own validation (e.g. a server field error). */
  error?: string
  disabled?: boolean
  /** Text under the input. Defaults to the 8 to 72 characters rule. */
  helper?: string
  showGenerate?: boolean
}>(), {
  name: 'temporaryPassword',
  error: undefined,
  disabled: false,
  helper: undefined,
  showGenerate: true
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const COPIED_FOR_MS = 2000

// No look-alikes: 0 O 1 l I are left out, so a password read aloud or copied by hand survives (6.5).
const UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
const LOWER = 'abcdefghijkmnopqrstuvwxyz'
const DIGITS = '23456789'
const ALPHABET = UPPER + LOWER + DIGITS
const GENERATED_LENGTH = 12

const helperId = useId()

let copiedTimer: ReturnType<typeof setTimeout> | undefined

// Hooks
onBeforeUnmount(() => clearTimeout(copiedTimer))

// Refs
const revealed = ref(false)
const copied = ref(false)
const status = ref('')

// Computed
const helperText = computed(() => props.helper ?? t('employees.passwordField.helper'))

// Watchers
// A cleared field (Add another, dialog closed) starts masked again.
watch(() => props.modelValue, (value) => {
  if (!value) {
    revealed.value = false
    copied.value = false
  }
})

// Functions
function onGenerate() {
  emit('update:modelValue', generateTemporaryPassword())
  // Reveal it so the owner can read it out; focus stays on Generate.
  revealed.value = true
  announce(t('employees.passwordField.generated'))
}

async function onCopy() {
  if (!props.modelValue) return
  try {
    await navigator.clipboard.writeText(props.modelValue)
    copied.value = true
    announce(t('employees.passwordField.copied'))
    clearTimeout(copiedTimer)
    copiedTimer = setTimeout(() => {
      copied.value = false
    }, COPIED_FOR_MS)
  } catch {
    // Clipboard blocked (permissions, insecure context): the value can still be selected by hand.
    announce(t('employees.reveal.copyFailed'))
  }
}

/**
 * 12 random characters from the unambiguous alphabet, from the browser's secure RNG
 * (`crypto.getRandomValues`), with rejection sampling so every character is equally likely.
 * Retries until upper case, lower case and a digit are all present.
 */
function generateTemporaryPassword(): string {
  const limit = 256 - (256 % ALPHABET.length)
  for (;;) {
    let result = ''
    while (result.length < GENERATED_LENGTH) {
      const bytes = crypto.getRandomValues(new Uint8Array(GENERATED_LENGTH * 2))
      for (const byte of bytes) {
        if (byte < limit && result.length < GENERATED_LENGTH) result += ALPHABET.charAt(byte % ALPHABET.length)
      }
    }
    if (/[A-Z]/.test(result) && /[a-z]/.test(result) && /\d/.test(result)) return result
  }
}

/** Clear first so the same message is announced again on a repeat action. */
function announce(message: string) {
  status.value = ''
  void nextTick(() => {
    status.value = message
  })
}
</script>
