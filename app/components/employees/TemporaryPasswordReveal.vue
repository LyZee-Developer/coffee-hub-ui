<!--
  One-time display of a temporary password after "Add employee" or "Reset password":
  optional sign-in email, the password in a selectable monospace block with Copy, and the "shown only now" note.
  The password is not in a live region, so it is never announced automatically.
  Presentational: props in. Spec: docs/features/02-employee-management/ui-spec.md sections 4.2, 4.3, 6.6.
-->
<template>
  <div>
    <dl class="flex flex-col gap-3">
      <div
        v-if="email"
        class="flex flex-wrap items-baseline gap-x-3 gap-y-0.5"
      >
        <dt class="w-36 shrink-0 text-caption text-muted">
          {{ t('employees.reveal.signInEmail') }}
        </dt>
        <dd class="min-w-0 text-sm break-all text-default">
          {{ email }}
        </dd>
      </div>

      <div>
        <dt
          :id="labelId"
          class="text-caption text-muted"
        >
          {{ t('employees.reveal.temporaryPassword') }}
        </dt>
        <dd class="mt-1.5 flex items-center gap-3 rounded-md bg-elevated py-2 ps-3 pe-2">
          <code
            :aria-labelledby="labelId"
            :aria-describedby="noteId"
            class="min-w-0 flex-1 font-mono text-base tracking-wide break-all text-highlighted select-all"
          >{{ password }}</code>
          <UButton
            type="button"
            color="neutral"
            variant="soft"
            size="sm"
            :icon="copied ? 'i-lucide-check' : 'i-lucide-copy'"
            :label="copied ? t('employees.reveal.copied') : t('employees.reveal.copy')"
            :aria-label="copied ? t('employees.reveal.copied') : t('employees.reveal.copyFor', { name: employeeName })"
            class="shrink-0 bg-default hover:bg-accented"
            @click="onCopy"
          />
        </dd>
      </div>
    </dl>

    <p
      :id="noteId"
      class="mt-2 text-caption text-muted"
    >
      {{ t('employees.reveal.shownOnce') }}
    </p>

    <p
      class="sr-only"
      aria-live="polite"
    >
      {{ status }}
    </p>
  </div>
</template>

<script setup lang="ts">
// Constants
const { t } = useI18n()

const props = withDefaults(defineProps<{
  password: string
  employeeName: string
  email?: string
}>(), {
  email: ''
})

const COPIED_FOR_MS = 2000

const labelId = useId()
const noteId = useId()

let copiedTimer: ReturnType<typeof setTimeout> | undefined

// Hooks
onBeforeUnmount(() => clearTimeout(copiedTimer))

// Refs
const copied = ref(false)
const status = ref('')

// Functions
async function onCopy() {
  status.value = ''
  try {
    await navigator.clipboard.writeText(props.password)
    copied.value = true
    await nextTick()
    status.value = t('employees.reveal.passwordCopied')
    clearTimeout(copiedTimer)
    copiedTimer = setTimeout(() => {
      copied.value = false
    }, COPIED_FOR_MS)
  } catch {
    // Clipboard blocked: the code block is select-all, so a tap or double-click selects it.
    await nextTick()
    status.value = t('employees.reveal.copyFailed')
  }
}
</script>
