<!--
  Crops a photo to a circle: drag the photo (or use the arrow keys) to move it, and the slider or the mouse wheel to
  zoom. "Use photo" emits the round picture as a new file; nothing is uploaded here.
  Used by PhotoPicker.vue. The maths is in utils/PhotoCropUtils.ts.
-->
<template>
  <UModal
    :open="open"
    :title="t('photo.crop.title')"
    :description="t('photo.crop.help')"
    :dismissible="!creating"
    @update:open="value => emit('update:open', value)"
  >
    <template #body>
      <div class="flex flex-col items-center gap-5">
        <div class="relative size-64 overflow-hidden rounded-lg bg-elevated">
          <canvas
            ref="preview"
            :width="PREVIEW_PIXELS"
            :height="PREVIEW_PIXELS"
            tabindex="0"
            role="application"
            :aria-label="t('photo.crop.moveAria')"
            :class="['size-full touch-none', isDragging ? 'cursor-grabbing' : 'cursor-grab']"
            @pointerdown="onDragStart"
            @pointermove="onDragMove"
            @pointerup="isDragging = false"
            @pointercancel="isDragging = false"
            @wheel.prevent="onWheel"
            @keydown="onKeydown"
          />
          <!-- The ring is wide enough to cover the corners, so only the circle stays bright -->
          <div class="pointer-events-none absolute inset-0 rounded-full ring-[100px] ring-default/70" />
          <div class="pointer-events-none absolute inset-0 rounded-full border-2 border-default" />
        </div>

        <div class="flex w-full max-w-64 items-center gap-3">
          <UIcon
            name="i-lucide-zoom-out"
            class="size-4 shrink-0 text-muted"
            aria-hidden="true"
          />
          <USlider
            :model-value="crop.zoom"
            :min="PHOTO_MIN_ZOOM"
            :max="PHOTO_MAX_ZOOM"
            :step="PHOTO_ZOOM_STEP"
            :aria-label="t('photo.crop.zoom')"
            @update:model-value="value => zoomTo(value ?? PHOTO_MIN_ZOOM)"
          />
          <UIcon
            name="i-lucide-zoom-in"
            class="size-4 shrink-0 text-muted"
            aria-hidden="true"
          />
        </div>

        <UAlert
          v-if="failed"
          role="alert"
          color="error"
          variant="subtle"
          icon="i-lucide-circle-alert"
          :title="t('photo.errors.unreadable')"
        />
      </div>
    </template>

    <template #footer>
      <UButton
        type="button"
        color="neutral"
        variant="outline"
        :label="t('photo.crop.cancel')"
        :disabled="creating"
        @click="emit('update:open', false)"
      />
      <UButton
        type="button"
        color="primary"
        :label="t('photo.crop.use')"
        :loading="creating"
        @click="onUse"
      />
    </template>
  </UModal>
</template>

<script setup lang="ts">
// Imports
import {
  PHOTO_FILE_TYPE,
  PHOTO_KEY_STEP_PX,
  PHOTO_MAX_ZOOM,
  PHOTO_MIN_ZOOM,
  PHOTO_QUALITY,
  PHOTO_SIZE_PX,
  PHOTO_ZOOM_STEP
} from '~/constant/PhotoConstant'
import type { PhotoCrop } from '~/utils/PhotoCropUtils'

// Constants
const props = defineProps<{
  open: boolean
  image: ImageBitmap
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  /** The round picture, ready to upload. */
  'cropped': [photo: File]
}>()

const { t } = useI18n()
const preview = useTemplateRef('preview')

/** Drawn at twice its size on screen, so it stays sharp on phones and good monitors. */
const PREVIEW_PIXELS = 512

/** How each arrow key moves the photo: [right, down]. */
const KEY_DIRECTIONS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1]
}

/** Where the pointer was at the last move. Not reactive: nothing on screen shows it. */
let lastPointer = { x: 0, y: 0 }

// Refs
const crop = ref<PhotoCrop>(centeredCrop(props.image))
const isDragging = ref(false)
const creating = ref(false)
const failed = ref(false)

// Watchers
watch(() => props.image, (image) => {
  crop.value = centeredCrop(image)
  failed.value = false
})

// `preview` too: the canvas only exists once the dialog is on screen.
watch([preview, crop], () => {
  if (preview.value) drawCrop(preview.value, props.image, crop.value)
})

// Functions
function onDragStart(event: PointerEvent) {
  isDragging.value = true
  lastPointer = { x: event.clientX, y: event.clientY }
  // Keep getting the moves when the pointer leaves the preview.
  preview.value?.setPointerCapture(event.pointerId)
}

function onDragMove(event: PointerEvent) {
  if (!isDragging.value) return
  moveBy(event.clientX - lastPointer.x, event.clientY - lastPointer.y)
  lastPointer = { x: event.clientX, y: event.clientY }
}

function onWheel(event: WheelEvent) {
  const step = event.deltaY < 0 ? PHOTO_ZOOM_STEP : -PHOTO_ZOOM_STEP
  zoomTo(crop.value.zoom + step)
}

function onKeydown(event: KeyboardEvent) {
  const direction = KEY_DIRECTIONS[event.key]
  if (!direction) return
  event.preventDefault()
  moveBy(direction[0] * PHOTO_KEY_STEP_PX, direction[1] * PHOTO_KEY_STEP_PX)
}

async function onUse() {
  creating.value = true
  failed.value = false
  try {
    emit('cropped', await toCirclePhoto(props.image, crop.value, PHOTO_SIZE_PX, PHOTO_FILE_TYPE, PHOTO_QUALITY))
  } catch {
    failed.value = true
  } finally {
    creating.value = false
  }
}

/** Moves the photo by this many pixels on screen. */
function moveBy(right: number, down: number) {
  if (!preview.value) return
  crop.value = dragCrop(props.image, crop.value, right, down, preview.value.clientWidth)
}

function zoomTo(zoom: number) {
  const allowedZoom = Math.min(Math.max(zoom, PHOTO_MIN_ZOOM), PHOTO_MAX_ZOOM)
  crop.value = keepCropInside(props.image, { ...crop.value, zoom: allowedZoom })
}
</script>
