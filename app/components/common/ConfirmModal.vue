<!--
  The app's one "Are you sure?" dialog (owner's choice 2026-12-21): every update or delete asks with it first.
  Centered: a colored shape on soft rings, title, description, then Cancel and the confirm button side by side.
  `status` picks the look: success, error (danger), warning, info or neutral (constant/ConfirmConstant.ts).
  With `show-cancel` off it only informs (AppLockedNotice.vue): one button to close it.
  Presentational: it emits `confirm`; the page does the work, sets `loading`, and passes a problem back in `error`.
-->
<template>
  <!-- z-50 keeps the dialog above whatever opened it, e.g. the phone menu -->
  <UModal
    :open="open"
    :title="title"
    :description="description"
    :dismissible="!loading"
    :ui="{ overlay: 'z-50', content: 'z-50 sm:max-w-md rounded-2xl' }"
    @update:open="value => emit('update:open', value)"
  >
    <template #content>
      <div class="relative flex flex-col items-center px-6 pt-8 pb-6 text-center sm:px-8">
        <UButton
          type="button"
          color="neutral"
          variant="ghost"
          icon="i-lucide-x"
          :aria-label="t('confirm.close')"
          :disabled="loading"
          class="absolute top-3 right-3"
          @click="emit('update:open', false)"
        />

        <!-- Status mark: two soft rings around a solid shape -->
        <div
          :class="['flex size-20 items-center justify-center rounded-full', look.outerRingClass]"
          aria-hidden="true"
        >
          <div :class="['flex size-14 items-center justify-center rounded-full', look.innerRingClass]">
            <div :class="['flex size-9 items-center justify-center', look.shapeClass]">
              <UIcon
                :name="icon ?? look.icon"
                :class="['size-5', look.glyphClass]"
              />
            </div>
          </div>
        </div>

        <!-- The dialog's accessible name and description come from the title/description props; these are the visible copies. -->
        <p
          class="mt-5 text-xl font-medium text-highlighted"
          aria-hidden="true"
        >
          {{ title }}
        </p>
        <p
          class="mt-2 max-w-sm text-sm text-muted"
          aria-hidden="true"
        >
          {{ description }}
        </p>

        <UAlert
          v-if="error"
          role="alert"
          color="error"
          variant="subtle"
          icon="i-lucide-circle-alert"
          :title="error"
          class="mt-5 text-left"
        />

        <div :class="['mt-6 grid w-full gap-3', { 'grid-cols-2': showCancel }]">
          <UButton
            v-if="showCancel"
            type="button"
            color="neutral"
            variant="outline"
            size="lg"
            block
            :label="cancelLabel ?? t('confirm.cancel')"
            :disabled="loading"
            @click="emit('update:open', false)"
          />
          <UButton
            type="button"
            :color="look.buttonColor"
            size="lg"
            block
            :label="confirmLabel"
            :loading="loading"
            @click="emit('confirm')"
          />
        </div>
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
// Imports
import { CONFIRM_STATUS_LOOKS } from '~/constant/ConfirmConstant'
import type { ConfirmStatus } from '~/constant/ConfirmConstant'

// Constants
const props = withDefaults(defineProps<{
  open: boolean
  /** The look: success, error (danger), warning, info or neutral. */
  status?: ConfirmStatus
  /** Already translated, e.g. "Delete Downtown?". */
  title: string
  /** Already translated: say what will happen (and what is lost, for a delete). */
  description: string
  /** Already translated, e.g. "Delete branch". */
  confirmLabel: string
  /** Already translated; defaults to "Cancel". */
  cancelLabel?: string
  /** False for a message with nothing to decide: only the confirm button shows. */
  showCancel?: boolean
  /** A Lucide icon instead of the status's own glyph. */
  icon?: string
  /** True while the confirmed action runs: the buttons wait and the dialog can't be closed. */
  loading?: boolean
  /** Already translated; shown when the action failed, so the person can try again or cancel. */
  error?: string | null
}>(), {
  status: 'neutral',
  cancelLabel: undefined,
  showCancel: true,
  icon: undefined,
  loading: false,
  error: null
})

const emit = defineEmits<{
  'update:open': [value: boolean]
  'confirm': []
}>()

const { t } = useI18n()

// Computed
const look = computed(() => CONFIRM_STATUS_LOOKS[props.status])
</script>
