<!--
  Loads and saves the business settings. The first save happens at once; every later save asks first
  (owner's rule: confirm before each update).
-->
<template>
  <UEmpty
    v-if="store.loadStatus === 'error'"
    icon="i-lucide-circle-alert"
    :title="t('businessSettings.page.loadFailedTitle')"
    :description="t('businessSettings.page.loadFailedText')"
    :actions="[{ label: t('common.tryAgain'), color: 'neutral', variant: 'soft', icon: 'i-lucide-rotate-cw', onClick: () => store.load() }]"
    variant="naked"
    class="rounded-xl bg-default py-16 ring ring-default"
  />

  <div
    v-else-if="store.loadStatus !== 'ready'"
    class="flex flex-col gap-4"
  >
    <USkeleton
      v-for="card in SKELETON_CARDS"
      :key="card"
      class="h-48 w-full rounded-xl"
    />
  </div>

  <div v-else>
    <BusinessSettingsForm
      :settings="store.settings"
      :saving="saving"
      :server-errors="fieldErrors"
      :banner="banner"
      @submit="onFormSubmit"
    />

    <ConfirmModal
      v-model:open="confirmOpen"
      status="info"
      :title="t('businessSettings.confirm.title')"
      :description="t('businessSettings.confirm.text')"
      :confirm-label="t('businessSettings.confirm.button')"
      :loading="saving"
      @confirm="onConfirm"
    />
  </div>
</template>

<script setup lang="ts">
// Imports
import BusinessSettingsForm from '~/components/business/BusinessSettingsForm.vue'
import type { BusinessSettingsFieldError } from '~/components/business/BusinessSettingsForm.vue'
import ConfirmModal from '~/components/common/ConfirmModal.vue'
import { useBusinessSettingsStore } from '~/store/businessSettings'
import type { BusinessSettingsRequest } from '~/types/businessSettings'

// Constants
const { t } = useI18n()
const toast = useToast()
const store = useBusinessSettingsStore()

const SKELETON_CARDS = 3
const SUCCESS_TOAST_MS = 4000

// Hooks
onMounted(() => {
  void store.load()
})

// Refs
const saving = ref(false)
const fieldErrors = ref<BusinessSettingsFieldError[]>([])
const banner = ref<string | null>(null)

const confirmOpen = ref(false)
/** The checked form values, waiting for the confirm dialog. */
const pendingValues = ref<BusinessSettingsRequest | null>(null)

// Functions
function onFormSubmit(values: BusinessSettingsRequest) {
  if (store.settings === null) {
    void save(values)
    return
  }
  pendingValues.value = values
  confirmOpen.value = true
}

async function onConfirm() {
  if (!pendingValues.value) return
  await save(pendingValues.value)
  // Problems are shown on the form, so the dialog closes either way.
  confirmOpen.value = false
}

async function save(values: BusinessSettingsRequest) {
  saving.value = true
  banner.value = null
  fieldErrors.value = []
  try {
    await store.save(values)
    toast.add({
      title: t('businessSettings.toast.saved'),
      color: 'success',
      icon: 'i-lucide-circle-check',
      duration: SUCCESS_TOAST_MS
    })
  } catch (error) {
    const keys = businessSettingsSaveErrorKeys(toProblem(error))
    fieldErrors.value = keys.fields.map(field => ({ name: field.name, message: t(field.messageKey) }))
    banner.value = t(keys.bannerKey)
  } finally {
    saving.value = false
  }
}
</script>
