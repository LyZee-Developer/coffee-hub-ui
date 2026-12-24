<!-- One user with extra permissions: name, role and buttons, and what the user may do when it is open. Starts closed. -->
<template>
  <div>
    <div class="flex items-center gap-2 p-2 sm:gap-3 sm:p-3">
      <button
        type="button"
        class="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-1 py-1 text-start hover:bg-elevated/60 focus-visible:outline-2 focus-visible:outline-primary sm:gap-3"
        :aria-expanded="isOpen"
        :aria-controls="detailsId"
        @click="isOpen = !isOpen"
      >
        <UIcon
          name="i-lucide-chevron-right"
          :class="['size-4 shrink-0 text-muted', { 'rotate-90': isOpen }]"
          aria-hidden="true"
        />
        <UAvatar
          :alt="user.fullNameEn ?? user.fullName"
          class="shrink-0"
        />
        <span class="min-w-0 flex-1">
          <span class="block break-words text-sm font-medium text-highlighted">{{ name }}</span>
          <span class="block break-words text-caption text-muted">{{ user.username }} · {{ roleName }}</span>
        </span>
        <UBadge
          color="primary"
          variant="subtle"
          :label="t('userPermissions.row.count', { count: user.permissionCodes.length })"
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
          :aria-label="t('permissions.actions.editAria', { name })"
          @click="emit('edit')"
        />
        <UButton
          type="button"
          color="error"
          variant="ghost"
          size="sm"
          icon="i-lucide-trash-2"
          :title="t('userPermissions.actions.remove')"
          :aria-label="t('userPermissions.actions.removeAria', { name })"
          @click="emit('remove')"
        />
      </div>
    </div>

    <div
      v-show="isOpen"
      :id="detailsId"
      class="flex flex-col gap-4 border-t border-default px-4 py-3 sm:ps-12"
    >
      <section
        v-for="section in sections"
        :key="section.title"
      >
        <h3 class="text-caption font-medium text-muted">
          {{ section.title }}
        </h3>
        <p
          v-if="section.codes.length === 0"
          class="mt-1 text-sm text-muted"
        >
          {{ t('userPermissions.row.none') }}
        </p>
        <ul
          v-else
          class="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-2"
        >
          <li
            v-for="code in section.codes"
            :key="code"
            class="flex min-w-0 items-start gap-2"
          >
            <UIcon
              :name="section.icon"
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
import type { UserPermissionsResponse } from '~/types/userPermission'

// Constants
const props = defineProps<{
  user: UserPermissionsResponse
  /** Already in the current language; "No role yet" when there is none. */
  roleName: string
  /** Every active permission, to show descriptions instead of codes. */
  permissions: PermissionResponse[]
}>()

const emit = defineEmits<{
  edit: []
  remove: []
}>()

const { t, locale } = useI18n()
const detailsId = useId()

// Refs
const isOpen = ref(false)

// Computed
const name = computed(() => pickLocalizedName(props.user.fullName, props.user.fullNameEn, locale.value))

const includedCodes = computed(() => includedPermissionCodes(props.user))

/**
 * What the user may do, by where it comes from. "Included" shows only when a group gives something more,
 * and "From the role" only when the user has a role.
 */
const sections = computed(() => [
  {
    title: t('userPermissions.row.own'),
    codes: props.user.permissionCodes,
    icon: 'i-lucide-shield-plus',
    iconClass: 'text-primary'
  },
  ...(includedCodes.value.length > 0
    ? [{
        title: t('userPermissions.row.included'),
        codes: includedCodes.value,
        icon: 'i-lucide-shield-check',
        iconClass: 'text-primary'
      }]
    : []),
  ...(props.user.roleCode !== null
    ? [{
        title: t('userPermissions.row.fromRole', { role: props.roleName }),
        codes: props.user.roleAllowedCodes,
        icon: 'i-lucide-shield-check',
        iconClass: 'text-muted'
      }]
    : [])
])
</script>
