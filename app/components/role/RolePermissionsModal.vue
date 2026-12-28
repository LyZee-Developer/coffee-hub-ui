<!--
  Choose what one role may do (role-api-requests.md, section 7): a tick list with a search box.
  It starts with the role's `permissionCodes` and emits the COMPLETE new list. Never send `allowedCodes` back:
  the role would then keep each item even after it leaves its group.
  Presentational: the parent component asks to confirm and saves.
-->
<template>
  <UModal
    :open="open"
    :title="t('roles.permissionsForm.title', { name: roleName })"
    :description="t('roles.permissionsForm.description')"
    :ui="{ content: 'sm:max-w-lg' }"
    @update:open="value => emit('update:open', value)"
  >
    <template #body>
      <UEmpty
        v-if="permissions.length === 0"
        icon="i-lucide-shield-plus"
        :title="t('permissions.page.emptyTitle')"
        :description="t('permissions.page.emptyText')"
        :actions="[{ label: t('permissions.page.title'), color: 'neutral', variant: 'soft', icon: 'i-lucide-arrow-right', to: PERMISSIONS_PATH }]"
        variant="naked"
      />
      <fieldset
        v-else
        class="min-w-0"
      >
        <legend class="sr-only">
          {{ t('roles.permissionsForm.legend') }}
        </legend>
        <div class="flex items-center gap-2">
          <UInput
            v-model="searchText"
            icon="i-lucide-search"
            :placeholder="t('permissions.filters.search')"
            :aria-label="t('permissions.filters.search')"
            class="min-w-0 flex-1"
          />
          <UButton
            type="button"
            color="neutral"
            variant="soft"
            :disabled="shownCodes.length === 0"
            :label="isEveryShownTicked ? t('permissions.roles.untickAll') : t('permissions.roles.tickAll')"
            class="shrink-0"
            @click="tick(shownCodes, !isEveryShownTicked)"
          />
        </div>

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
              :model-value="tickedCodes.includes(permission.code)"
              :label="permission.description"
              :description="permission.code"
              :ui="{ label: 'break-words', description: 'break-all text-caption' }"
              @update:model-value="value => tick([permission.code], value === true)"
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
          {{ t('permissions.roles.selected', { count: tickedCodes.length, total: permissions.length }) }}
        </p>
      </fieldset>
    </template>

    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton
          type="button"
          color="neutral"
          variant="ghost"
          :label="t('permissions.form.cancel')"
          @click="emit('update:open', false)"
        />
        <UButton
          v-if="permissions.length > 0"
          type="button"
          color="primary"
          :disabled="!hasChanges"
          :label="t('permissions.form.save')"
          @click="emit('submit', tickedCodes)"
        />
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
// Imports
import type { PermissionResponse } from '~/types/permission'
import type { RoleWithPermissions } from '~/types/role'

// Constants
const props = defineProps<{
  open: boolean
  role: RoleWithPermissions | null
  /** Every active permission. */
  permissions: PermissionResponse[]
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  'submit': [permissionCodes: string[]]
}>()

const { t, locale } = useI18n()

/** Where permissions are created (Settings > Permissions). */
const PERMISSIONS_PATH = '/settings/permissions'

// Refs
const searchText = ref('')
/** The ticks on screen; they become the role's permissions only after saving. */
const tickedCodes = ref<string[]>([])

// Computed
const roleName = computed(() => props.role ? pickLocalizedName(props.role.name, props.role.nameEn, locale.value) : '')

const shownPermissions = computed(() => filterPermissions(props.permissions, searchText.value, 'all'))
const shownCodes = computed(() => shownPermissions.value.map(permission => permission.code))
const isEveryShownTicked = computed(() =>
  shownCodes.value.length > 0 && shownCodes.value.every(code => tickedCodes.value.includes(code)))

const hasChanges = computed(() =>
  props.role !== null && !hasSameCodes(tickedCodes.value, props.role.permissions.permissionCodes))

// Watchers
watch(() => props.open, (isOpen) => {
  if (!isOpen) return
  searchText.value = ''
  tickedCodes.value = [...(props.role?.permissions.permissionCodes ?? [])]
})

// Functions
function tick(codes: string[], isOn: boolean) {
  tickedCodes.value = withPermissionCodes(tickedCodes.value, codes, isOn)
}
</script>
