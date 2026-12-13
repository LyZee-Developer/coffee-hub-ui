<!--
  Generic confirmation dialog: title, what happens, Cancel and one action button.
  Used for "Disable login" and "Deactivate" now, and by later features.
  Focus starts on Cancel so Enter does not confirm by accident. While `loading`, the dialog can't be
  dismissed and Cancel is disabled; an error keeps it open with an inline alert.
  Presentational: props in, events out. Spec: docs/features/02-employee-management/ui-spec.md section 4.4.
-->
<template>
  <UModal
    :open="open"
    :title="title"
    :description="description"
    :dismissible="!loading"
    :close="loading ? false : { size: 'sm' }"
    :content="{ onOpenAutoFocus }"
    @update:open="value => emit('update:open', value)"
  >
    <template
      v-if="error"
      #body
    >
      <div aria-live="polite">
        <UAlert
          role="alert"
          color="error"
          variant="subtle"
          icon="i-lucide-circle-alert"
          :title="error"
          class="motion-safe:animate-fade-in"
        />
      </div>
    </template>

    <template #footer>
      <div class="flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row">
        <UButton
          ref="cancel"
          type="button"
          color="neutral"
          variant="ghost"
          :label="t('confirm.cancel')"
          :disabled="loading"
          class="justify-center max-sm:h-9"
          @click="emit('update:open', false)"
        />
        <UButton
          type="button"
          :color="color"
          variant="solid"
          :label="loading ? loadingLabel : confirmLabel"
          :loading="loading"
          :aria-busy="loading || undefined"
          :aria-disabled="loading || undefined"
          class="justify-center max-sm:h-9"
          @click="onConfirm"
        />
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
// Constants
const { t } = useI18n()

const props = withDefaults(defineProps<{
  open: boolean
  title: string
  description: string
  confirmLabel: string
  loadingLabel: string
  color?: 'error' | 'primary'
  loading?: boolean
  error?: string
}>(), {
  color: 'error',
  loading: false,
  error: undefined
})

const emit = defineEmits<{
  'update:open': [value: boolean]
  'confirm': []
}>()

const cancel = useTemplateRef('cancel')

// Functions
function onConfirm() {
  // aria-disabled (not native disabled) keeps focus on the pressed button while it loads.
  if (props.loading) return
  emit('confirm')
}

function onOpenAutoFocus(event: Event) {
  event.preventDefault()
  const element = cancel.value?.$el as HTMLElement | undefined
  element?.focus()
}
</script>
