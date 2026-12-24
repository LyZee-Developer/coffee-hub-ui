<!--
  Tick list of the permissions that go into a group, with a search box.
  A permission that already contains the group can't be ticked: that would make a circle.
-->
<template>
  <fieldset
    class="min-w-0"
    :disabled="disabled"
  >
    <legend class="mb-1 text-sm font-medium text-default">
      {{ t('permissionGroups.form.items') }}
      <span
        class="text-error"
        aria-hidden="true"
      >*</span>
    </legend>
    <!-- Enter in the search box must not send the form around it. -->
    <UInput
      v-model="searchText"
      icon="i-lucide-search"
      :placeholder="t('permissions.filters.search')"
      :aria-label="t('permissions.filters.search')"
      class="w-full"
      @keydown.enter.prevent
    />

    <ul
      v-if="shownPermissions.length > 0"
      class="relative mt-2 flex max-h-64 flex-col gap-1 overflow-y-auto rounded-lg p-3 ring ring-default"
    >
      <li
        v-for="permission in shownPermissions"
        :key="permission.code"
        class="py-1"
      >
        <UCheckbox
          :model-value="selectedCodes.includes(permission.code)"
          :label="permission.description"
          :description="describe(permission)"
          :disabled="disabled || blockedCodes.includes(permission.code)"
          :ui="{ label: 'break-words', description: 'break-all text-caption' }"
          @update:model-value="value => onTick(permission.code, value === true)"
        />
      </li>
    </ul>
    <p
      v-else
      class="mt-2 rounded-lg p-3 text-sm text-muted ring ring-default"
    >
      {{ t('permissions.page.noMatchTitle') }}
    </p>

    <p class="mt-2 text-sm text-muted">
      {{ t('permissionGroups.form.ticked', { count: selectedCodes.length }) }}
    </p>
    <p
      v-if="error"
      role="alert"
      class="mt-1 text-sm text-error"
    >
      {{ error }}
    </p>
  </fieldset>
</template>

<script setup lang="ts">
// Imports
import type { PermissionResponse } from '~/types/permission'

// Constants
const props = defineProps<{
  permissions: PermissionResponse[]
  selectedCodes: string[]
  /** Permissions that already contain the group. */
  blockedCodes: string[]
  disabled: boolean
  /** Already translated; null when there is no problem. */
  error: string | null
}>()

const emit = defineEmits<{
  'update:selectedCodes': [codes: string[]]
}>()

const { t } = useI18n()

// Refs
const searchText = ref('')

// Computed
const shownPermissions = computed(() => filterPermissions(props.permissions, searchText.value, 'all'))

// Functions
function onTick(code: string, isOn: boolean) {
  emit('update:selectedCodes', withPermissionCodes(props.selectedCodes, [code], isOn))
}

/** The code, plus the reason when the permission can't be ticked. */
function describe(permission: PermissionResponse): string {
  if (!props.blockedCodes.includes(permission.code)) return permission.code
  return t('permissionGroups.form.blocked', { code: permission.code })
}
</script>
