<!--
  Chooses a round photo: drop an image or click to browse, crop it to a circle, see the result.
  Nothing is uploaded here. `v-model` holds what to do when the form is saved (PhotoChange in types/file.ts):
  undefined = no change, null = remove the photo, a File = the new photo.
-->
<template>
  <UFormField
    :label="t('photo.label')"
    :error="errorText ?? undefined"
  >
    <div class="flex flex-col items-center gap-4 sm:flex-row">
      <div class="flex shrink-0 flex-col items-center gap-1">
        <PhotoAvatar
          :src="shownUrl"
          :name="name"
          :icon="name ? undefined : 'i-lucide-user-round'"
          class="size-24 text-2xl"
        />
        <UButton
          v-if="shownUrl"
          type="button"
          color="error"
          variant="link"
          size="sm"
          :label="t('photo.remove')"
          :disabled="disabled"
          @click="onRemove"
        />
      </div>

      <!-- The value stays null: a chosen image goes to the crop dialog, not into this box. -->
      <UFileUpload
        :model-value="null"
        :accept="PHOTO_ACCEPTED_TYPES.join(',')"
        :preview="false"
        :disabled="disabled"
        reset
        icon="i-lucide-image-up"
        :label="t('photo.drop')"
        :description="t('photo.rules', { size: PHOTO_MAX_MB })"
        class="min-h-32 w-full flex-1"
        @update:model-value="onChoose"
        @reject="showError('photo.errors.type')"
      />
    </div>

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

// Computed
const shownUrl = computed(() => photo.value === undefined ? props.currentUrl : newPhotoUrl.value)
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

/** Takes away a new photo first (back to the saved one); with no new photo, removes the saved one. */
function onRemove() {
  errorKey.value = null
  photo.value = photo.value ? undefined : null
}

function showError(key: string) {
  errorKey.value = key
}

/** Without this, a file dropped just beside the box opens in the browser and the form is lost. */
function ignoreMissedDrop(event: DragEvent) {
  event.preventDefault()
}

function forgetNewPhotoUrl() {
  if (newPhotoUrl.value) URL.revokeObjectURL(newPhotoUrl.value)
  newPhotoUrl.value = undefined
}
</script>
