<!--
  Tick list of the extra permissions of one user, with a search box.
  What the role already gives is ticked and locked. One that is given by the role AND to the user can be unticked:
  the user then still has it, but only from the role.
-->
<template>
  <fieldset
    class="min-w-0"
    :disabled="disabled"
  >
    <legend class="mb-1 text-sm font-medium text-default">
      {{ t('userPermissions.form.permissions') }}
    </legend>
    <p class="mb-2 text-sm text-muted">
      {{ t('userPermissions.form.groupHint') }}
    </p>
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
        class="flex items-start justify-between gap-2 py-1"
      >
        <UCheckbox
          :model-value="isOwn(permission.code) || isFromRole(permission.code)"
          :label="permission.description"
          :description="permission.code"
          :disabled="disabled || (isFromRole(permission.code) && !isOwn(permission.code))"
          class="min-w-0"
          :ui="{ label: 'break-words', description: 'break-all text-caption' }"
          @update:model-value="value => onTick(permission.code, value === true)"
        />
        <UBadge
          v-if="isFromRole(permission.code)"
          color="neutral"
          variant="subtle"
          size="sm"
          :label="isOwn(permission.code) ? t('userPermissions.form.fromRoleAndOwn') : t('userPermissions.form.fromRole')"
          class="shrink-0"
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
      {{ t('userPermissions.form.ticked', { count: selectedCodes.length }) }}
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
  /** The user's own permissions; never holds what only the role gives. */
  selectedCodes: string[]
  /** What the role gives, items of groups included. */
  roleCodes: string[]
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

function isOwn(code: string): boolean {
  return props.selectedCodes.includes(code)
}

function isFromRole(code: string): boolean {
  return props.roleCodes.includes(code)
}
</script>
