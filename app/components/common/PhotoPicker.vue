<!--
  Chooses a round photo: drop an image on the card or choose a file, crop it to a circle, see the result.
  Nothing is uploaded here. `v-model` holds what to do when the form is saved (PhotoChange in types/file.ts):
  undefined = no change, null = remove the photo, a File = the new photo.
-->
<template>
  <UFormField
    :label="t('photo.label')"
    :error="errorText ?? undefined"
  >
    <!-- Opens the file window. Its value stays null: a chosen image goes to the crop dialog. -->
    <UFileUpload
      v-slot="{ open }"
      :model-value="null"
      :accept="PHOTO_ACCEPTED_TYPES.join(',')"
      :dropzone="false"
      :disabled="disabled"
      reset
      @update:model-value="onChoose"
    >
      <!-- The whole card takes a dropped photo, so nobody has to aim at a small box. -->
      <div
        class="flex items-center gap-4 rounded-xl border p-4 transition-colors sm:gap-5"
        :class="isDragging ? 'border-dashed border-primary bg-primary/10' : 'border-default bg-elevated/50'"
        @dragover="onDragOver"
        @dragleave="onDragLeave"
        @drop="onDrop"
      >
        <PhotoAvatar
          :src="shownUrl"
          :name="name"
          :icon="name ? undefined : 'i-lucide-user-round'"
          class="size-20 shrink-0 bg-primary/10 text-2xl ring-4 ring-default sm:size-24"
          :ui="{ fallback: 'text-primary', icon: 'text-primary' }"
        />

        <div class="min-w-0 flex-1">
          <p
            class="text-sm font-medium text-highlighted"
            aria-live="polite"
          >
            {{ statusText }}
          </p>
          <p class="mt-1 text-xs text-muted">
            {{ t('photo.rules', { size: PHOTO_MAX_MB }) }}
          </p>
          <div class="mt-3 flex flex-wrap gap-2">
            <UButton
              type="button"
              color="neutral"
              variant="outline"
              size="sm"
              icon="i-lucide-image-up"
              :label="shownUrl ? t('photo.change') : t('photo.choose')"
              :disabled="disabled"
              @click="open()"
            />
            <UButton
              v-if="canUndo"
              type="button"
              color="neutral"
              variant="ghost"
              size="sm"
              icon="i-lucide-undo-2"
              :label="t('photo.undo')"
              :disabled="disabled"
              @click="onUndo"
            />
            <UButton
              v-else-if="shownUrl"
              type="button"
              color="error"
              variant="ghost"
              size="sm"
              icon="i-lucide-trash-2"
              :label="t('photo.remove')"
              :disabled="disabled"
              @click="onRemove"
            />
          </div>
        </div>
      </div>
    </UFileUpload>

    <PhotoCropModal
      v-if="imageToCrop"
      v-model:open="cropOpen"
      :image="imageToCrop"
      @cropped="onCropped"
    />
  </UFormField>
</template>

<script setup lang="ts">
// Imports
import type { FileUploadItem } from '@nuxt/ui'
import PhotoAvatar from './PhotoAvatar.vue'
import PhotoCropModal from './PhotoCropModal.vue'
import { PHOTO_ACCEPTED_TYPES, PHOTO_MAX_MB } from '~/constant/PhotoConstant'
import type { PhotoChange } from '~/types/file'

// Constants
const props = defineProps<{
  /** The saved photo, if there is one. */
  currentUrl?: string
  /** Whose photo it is: their first letters show while there is no photo. */
  name: string
  disabled?: boolean
}>()

const photo = defineModel<PhotoChange>()

const { t } = useI18n()

// Hooks
onMounted(() => {
  window.addEventListener('dragover', ignoreMissedDrop)
  window.addEventListener('drop', ignoreMissedDrop)
})

onBeforeUnmount(() => {
  window.removeEventListener('dragover', ignoreMissedDrop)
  window.removeEventListener('drop', ignoreMissedDrop)
  forgetNewPhotoUrl()
})

// Refs
const cropOpen = ref(false)
/** shallowRef: a picture can't be made reactive, and doesn't need to be. */
const imageToCrop = shallowRef<ImageBitmap | null>(null)
/** Address of the new photo inside this browser, only to show it before it is uploaded. */
const newPhotoUrl = ref<string>()
const errorKey = ref<string | null>(null)
const isDragging = ref(false)

// Computed
const shownUrl = computed(() => photo.value === undefined ? props.currentUrl : newPhotoUrl.value)
/** The saved photo was changed or removed in this form, so there is something to go back to. */
const canUndo = computed(() => photo.value !== undefined && props.currentUrl !== undefined)
const statusText = computed(() => {
  if (isDragging.value) return t('photo.dropNow')
  if (photo.value === null) return t('photo.removed')
  if (photo.value) return t('photo.ready')
  return t('photo.drop')
})
const errorText = computed(() => errorKey.value ? t(errorKey.value, { size: PHOTO_MAX_MB }) : null)

// Watchers
watch(photo, (newPhoto) => {
  forgetNewPhotoUrl()
  if (newPhoto) newPhotoUrl.value = URL.createObjectURL(newPhoto)
}, { immediate: true })

// Functions
async function onChoose(file: File | FileUploadItem | null | undefined) {
  if (!(file instanceof File)) return
  errorKey.value = null
  // The file window lets people pick "All files", so check the kind here too.
  if (!isAcceptedFileType(file, PHOTO_ACCEPTED_TYPES)) {
    showError('photo.errors.type')
    return
  }
  if (isFileTooLarge(file, megabytesToBytes(PHOTO_MAX_MB))) {
    showError('photo.errors.tooLarge')
    return
  }
  try {
    imageToCrop.value = await createImageBitmap(file)
    cropOpen.value = true
  } catch {
    // Damaged, or another kind of file with an image name.
    showError('photo.errors.unreadable')
  }
}

function onCropped(croppedPhoto: File) {
  photo.value = croppedPhoto
  cropOpen.value = false
}

/** A saved photo is removed when the form is saved; a new one that was never saved is just forgotten. */
function onRemove() {
  errorKey.value = null
  photo.value = props.currentUrl ? null : undefined
}

/** Back to the saved photo. */
function onUndo() {
  errorKey.value = null
  photo.value = undefined
}

function onDragOver(event: DragEvent) {
  // Only files: selected text can be dragged over the card too.
  if (!props.disabled && event.dataTransfer?.types.includes('Files')) isDragging.value = true
}

function onDragLeave(event: DragEvent) {
  const card = event.currentTarget as HTMLElement
  // Moving over the avatar or a button also fires "leave", but the file is still over the card.
  if (!card.contains(event.relatedTarget as Node | null)) isDragging.value = false
}

function onDrop(event: DragEvent) {
  isDragging.value = false
  if (!props.disabled) void onChoose(event.dataTransfer?.files[0])
}

function showError(key: string) {
  errorKey.value = key
}

/** Without this, a dropped file opens in the browser and the form is lost. */
function ignoreMissedDrop(event: DragEvent) {
  event.preventDefault()
}

function forgetNewPhotoUrl() {
  if (newPhotoUrl.value) URL.revokeObjectURL(newPhotoUrl.value)
  newPhotoUrl.value = undefined
}
</script>
