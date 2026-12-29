<!--
  Popup shown when someone clicks a feature they have no permission for (owner's request 2026-12-29).
  Opened with useLockedNotice(); it only informs, so it has one button.
-->
<template>
  <ConfirmModal
    v-model:open="isOpen"
    status="warning"
    icon="i-lucide-lock"
    :title="t('lockedNotice.title', { feature: featureName })"
    :description="description"
    :confirm-label="t('lockedNotice.ok')"
    :show-cancel="false"
    @confirm="isOpen = false"
  />
</template>

<script setup lang="ts">
// Imports
import ConfirmModal from '~/components/common/ConfirmModal.vue'
import { useAuthStore } from '~/store/auth'

// Constants
const { t } = useI18n()
const auth = useAuthStore()
const { isOpen, featureName } = useLockedNotice()

// Computed
/** When the permissions could not be loaded, "no permission" may be untrue, so the popup gives the real reason. */
const description = computed(() => auth.permissionsStatus === 'error'
  ? t('common.permissionsLoadFailed')
  : t('lockedNotice.text'))
</script>
