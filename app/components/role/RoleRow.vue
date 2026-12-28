<!--
  One role: name, code, how much it may do and its buttons; its permissions show when it is open. Starts closed.
  ADMIN and OWNER always have every permission, and can't be changed or deleted: a lock, no buttons.
-->
<template>
  <div>
    <div class="flex items-center gap-2 p-2 sm:gap-3 sm:p-3">
      <component
        :is="isLocked ? 'div' : 'button'"
        v-bind="isLocked ? {} : { 'type': 'button', 'aria-expanded': isOpen, 'aria-controls': detailsId }"
        :class="[
          'flex min-w-0 flex-1 items-center gap-2 rounded-lg px-1 py-1 text-start sm:gap-3',
          !isLocked && 'hover:bg-elevated/60 focus-visible:outline-2 focus-visible:outline-primary'
        ]"
        @click="onToggle"
      >
        <UIcon
          :name="isLocked ? 'i-lucide-lock' : 'i-lucide-chevron-right'"
          :class="['size-4 shrink-0 text-muted', { 'rotate-90': isOpen }]"
          aria-hidden="true"
        />
        <span class="min-w-0 flex-1">
          <span class="block break-words text-sm font-medium text-highlighted">{{ name }}</span>
          <span class="block break-all text-caption text-muted">{{ role.code }}</span>
        </span>
        <UBadge
          :color="isLocked || chosenCount > 0 ? 'primary' : 'neutral'"
          variant="subtle"
          :label="isLocked ? t('roles.row.all') : t('roles.row.count', { count: chosenCount })"
          class="shrink-0"
        />
      </component>
      <div
        v-if="!isLocked"
        class="flex shrink-0"
      >
        <UButton
          type="button"
          color="neutral"
          variant="soft"
          size="sm"
          icon="i-lucide-shield-check"
          :label="t('roles.actions.permissions')"
          :title="t('roles.actions.permissions')"
          :aria-label="t('roles.actions.permissionsAria', { name })"
          class="sm:me-1"
          :ui="{ label: 'hidden sm:inline' }"
          @click="emit('choose-permissions')"
        />
        <UButton
          type="button"
          color="neutral"
          variant="ghost"
          size="sm"
          icon="i-lucide-pencil"
          :title="t('roles.actions.edit')"
          :aria-label="t('roles.actions.editAria', { name })"
          @click="emit('edit')"
        />
        <UButton
          type="button"
          color="error"
          variant="ghost"
          size="sm"
          icon="i-lucide-trash-2"
          :title="t('roles.actions.delete')"
          :aria-label="t('roles.actions.deleteAria', { name })"
          @click="emit('delete')"
        />
      </div>
    </div>

    <div
      v-if="!isLocked"
      v-show="isOpen"
      :id="detailsId"
      class="flex flex-col gap-4 border-t border-default px-4 py-3 sm:ps-11"
    >
      <p
        v-if="chosenCount === 0"
        class="text-sm text-muted"
      >
        {{ t('roles.row.none') }}
      </p>
      <section
        v-for="section in sections"
        :key="section.title"
      >
        <h3 class="text-caption font-medium text-muted">
          {{ section.title }}
        </h3>
        <ul class="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <li
            v-for="code in section.codes"
            :key="code"
            class="flex min-w-0 items-start gap-2"
          >
            <UIcon
              name="i-lucide-shield-check"
              :class="['mt-0.5 size-4 shrink-0', section.iconClass]"
              aria-hidden="true"
            />
            <div class="min-w-0">
              <p class="break-words text-sm text-default">
                {{ permissionDescription(code, permissions) }}
              </p>
              <p class="break-all text-caption text-muted">
                {{ code }}
              </p>
            </div>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
// Imports
import type { PermissionResponse } from '~/types/permission'
import type { RoleWithPermissions } from '~/types/role'

// Constants
const props = defineProps<{
  role: RoleWithPermissions
  /** Every active permission, to show descriptions instead of codes. */
  permissions: PermissionResponse[]
}>()

const emit = defineEmits<{
  'choose-permissions': []
  'edit': []
  'delete': []
}>()

const { t, locale } = useI18n()
const detailsId = useId()

// Refs
const isOpen = ref(false)

// Computed
const name = computed(() => pickLocalizedName(props.role.name, props.role.nameEn, locale.value))
const isLocked = computed(() => props.role.permissions.allPermissions)
const chosenCount = computed(() => props.role.permissions.permissionCodes.length)

/** The chosen permissions, then what comes along with a chosen group. Empty lists are left out. */
const sections = computed(() => [
  { title: t('roles.row.selected'), codes: props.role.permissions.permissionCodes, iconClass: 'text-primary' },
  { title: t('roles.row.included'), codes: includedRoleCodes(props.role.permissions), iconClass: 'text-muted' }
].filter(section => section.codes.length > 0))

// Functions
function onToggle() {
  if (!isLocked.value) isOpen.value = !isOpen.value
}
</script>
