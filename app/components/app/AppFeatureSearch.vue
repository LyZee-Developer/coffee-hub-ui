<!--
  Search box that finds a feature by name (owner's request 2026-12-29): type, then pick one to open it.
  It also matches the menu name, so "settings" lists every settings page. A locked feature shows a padlock and
  opens the "can't access" popup, like in the menu. The links come from searchableFeatures (utils/NavigationUtils.ts).
-->
<template>
  <!-- The value stays null: choosing a feature opens it, and the box is empty again for the next search. -->
  <UInputMenu
    :model-value="null"
    :model-modifiers="{ nullable: true }"
    :items="items"
    :filter-fields="['label', 'description']"
    icon="i-lucide-search"
    :placeholder="t('header.searchPlaceholder')"
    :aria-label="t('header.searchPlaceholder')"
    :autofocus="autofocus"
    :ui="{ trailing: 'hidden' }"
    class="w-full"
    @update:model-value="openFeature"
  >
    <template #item-trailing="{ item }">
      <template v-if="item.locked">
        <span class="sr-only">{{ t('common.noPermission') }}</span>
        <UIcon
          name="i-lucide-lock"
          class="size-4 text-dimmed"
          aria-hidden="true"
        />
      </template>
    </template>
    <template #empty="{ searchTerm }">
      {{ t('header.searchEmpty', { text: searchTerm }) }}
    </template>
  </UInputMenu>
</template>

<script setup lang="ts">
// Imports
import { useAuthStore } from '~/store/auth'

// Constants
interface FeatureItem {
  label: string
  /** Name of the menu the page is in; empty for a menu itself. */
  description?: string
  icon: string
  to: string
  locked: boolean
}

defineProps<{
  /** Puts the cursor in the box at once (the phone popup). */
  autofocus?: boolean
}>()

const emit = defineEmits<{
  /** A page was opened, so the phone popup can close. */
  opened: []
}>()

const { t } = useI18n()
const auth = useAuthStore()
const { showLockedNotice } = useLockedNotice()

// Computed
const items = computed<FeatureItem[]>(() => searchableFeatures(auth.session?.employee.role?.code).map(({ link, menu }) => ({
  label: t(link.labelKey),
  description: menu ? t(menu.labelKey) : undefined,
  icon: link.icon,
  to: link.to,
  locked: isLinkLocked(link, auth.permissions)
})))

// Functions
async function openFeature(item: FeatureItem | null) {
  if (!item) return
  if (item.locked) {
    showLockedNotice(item.label)
    return
  }
  await navigateTo(item.to)
  emit('opened')
}
</script>
