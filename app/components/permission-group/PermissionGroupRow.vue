<!-- One permission group: its name and buttons, and the permissions in it when it is open. Starts closed. -->
<template>
  <div>
    <div class="flex items-center gap-2 p-2 sm:gap-3 sm:p-3">
      <button
        type="button"
        class="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-1 py-1 text-start hover:bg-elevated/60 focus-visible:outline-2 focus-visible:outline-primary sm:gap-3"
        :aria-expanded="isOpen"
        :aria-controls="itemsId"
        @click="isOpen = !isOpen"
      >
        <UIcon
          name="i-lucide-chevron-right"
          :class="['size-4 shrink-0 text-muted', { 'rotate-90': isOpen }]"
          aria-hidden="true"
        />
        <span class="min-w-0 flex-1">
          <span class="block break-words text-sm font-medium text-highlighted">{{ group.permission.description }}</span>
          <span class="block break-all text-caption text-muted">{{ group.permission.code }}</span>
        </span>
        <UBadge
          color="primary"
          variant="subtle"
          :label="t('permissionGroups.row.count', { count: group.items.length })"
          class="shrink-0"
        />
      </button>
      <div class="flex shrink-0">
        <UButton
          type="button"
          color="neutral"
          variant="ghost"
          size="sm"
          icon="i-lucide-pencil"
          :title="t('permissions.actions.edit')"
          :aria-label="t('permissions.actions.editAria', { name: group.permission.description })"
          @click="emit('edit')"
        />
        <UButton
          type="button"
          color="error"
          variant="ghost"
          size="sm"
          icon="i-lucide-trash-2"
          :title="t('permissionGroups.actions.remove')"
          :aria-label="t('permissionGroups.actions.removeAria', { name: group.permission.description })"
          @click="emit('remove')"
        />
      </div>
    </div>

    <ul
      v-show="isOpen"
      :id="itemsId"
      class="flex flex-col gap-2 border-t border-default px-4 py-3 sm:ps-12"
    >
      <li
        v-for="item in group.items"
        :key="item.code"
        class="flex items-start gap-2"
      >
        <UIcon
          name="i-lucide-shield-check"
          class="mt-0.5 size-4 shrink-0 text-primary"
          aria-hidden="true"
        />
        <div class="min-w-0">
          <p class="break-words text-sm text-default">
            {{ item.description }}
          </p>
          <p class="break-all text-caption text-muted">
            {{ item.code }}
          </p>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
// Imports
import type { PermissionGroup } from '~/types/permission'

// Constants
defineProps<{
  group: PermissionGroup
}>()

const emit = defineEmits<{
  edit: []
  remove: []
}>()

const { t } = useI18n()
const itemsId = useId()

// Refs
const isOpen = ref(false)
</script>
