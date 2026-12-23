<!--
  The "Roles" tab: choose a role and tick what it may do (permission-api-design.md, 4.6 and 4.7).
  Ticks stay here until Save, which sends the COMPLETE list. ADMIN and OWNER always have everything: read-only.
  A parent does not include its children, so every box is ticked on its own; "All" ticks a whole branch of the tree.
  Data path: this component -> store/permission -> service/role -> API.
-->
<template>
  <div class="flex flex-col gap-4">
    <UFormField
      :label="t('permissions.roles.role')"
      class="sm:max-w-sm"
    >
      <USelect
        :model-value="store.selectedRoleId ?? undefined"
        :items="roleItems"
        :loading="store.rolesStatus === 'loading'"
        :disabled="saving"
        :placeholder="t('permissions.roles.rolePlaceholder')"
        class="w-full"
        @update:model-value="onRoleChosen"
      />
    </UFormField>

    <UEmpty
      v-if="hasFailed"
      icon="i-lucide-circle-alert"
      :title="t('permissions.page.loadFailedTitle')"
      :description="t('permissions.page.loadFailedText')"
      :actions="[{ label: t('common.tryAgain'), color: 'neutral', variant: 'soft', icon: 'i-lucide-rotate-cw', onClick: reload }]"
      variant="naked"
      class="rounded-xl bg-default py-16 ring ring-default"
    />

    <UEmpty
      v-else-if="store.rolesStatus === 'ready' && store.roles.length === 0"
      icon="i-lucide-users"
      :title="t('permissions.roles.noRolesTitle')"
      variant="naked"
      class="rounded-xl bg-default py-16 ring ring-default"
    />

    <div
      v-else-if="!store.rolePermissions || store.list === null"
      class="flex flex-col gap-2 rounded-xl bg-default p-4 ring ring-default"
    >
      <USkeleton
        v-for="row in SKELETON_ROWS"
        :key="row"
        class="h-10 w-full"
      />
    </div>

    <UEmpty
      v-else-if="tree.length === 0"
      icon="i-lucide-shield-plus"
      :title="t('permissions.roles.noPermissionsTitle')"
      :description="t('permissions.roles.noPermissionsText')"
      variant="naked"
      class="rounded-xl bg-default py-16 ring ring-default"
    />

    <template v-else>
      <UAlert
        v-if="isReadOnly"
        color="info"
        variant="subtle"
        icon="i-lucide-lock"
        :title="t('permissions.roles.readOnlyTitle')"
        :description="t('permissions.roles.readOnlyText')"
      />

      <PermissionTree
        v-model:expanded-codes="expandedCodes"
        :nodes="tree"
        class="rounded-xl bg-default p-3 ring ring-default sm:p-4"
      >
        <template #default="{ node: { permission, children } }">
          <div class="flex items-start gap-2 py-1.5">
            <UCheckbox
              :model-value="selectedCodes.includes(permission.code)"
              :label="permission.description"
              :description="permission.code"
              :disabled="isReadOnly || saving"
              :ui="{ root: 'min-w-0 flex-1', label: 'break-words', description: 'break-all text-caption' }"
              @update:model-value="value => tick([permission.code], value === true)"
            />
            <UButton
              v-if="children.length > 0 && !isReadOnly"
              type="button"
              color="neutral"
              variant="ghost"
              size="xs"
              :disabled="saving"
              :label="isBranchTicked(permission.code) ? t('permissions.roles.untickAll') : t('permissions.roles.tickAll')"
              :aria-label="isBranchTicked(permission.code) ? t('permissions.roles.untickAllAria', { name: permission.description }) : t('permissions.roles.tickAllAria', { name: permission.description })"
              @click="tick(branchCodes(permission.code), !isBranchTicked(permission.code))"
            />
          </div>
        </template>
      </PermissionTree>

      <div
        v-if="!isReadOnly"
        class="flex flex-col gap-2 sm:flex-row sm:items-center"
      >
        <p class="flex-1 text-sm text-muted">
          {{ t('permissions.roles.selected', { count: selectedCodes.length, total: activePermissions.length }) }}
          <span
            v-if="hasChanges"
            class="font-medium text-warning"
          >· {{ t('permissions.roles.unsaved') }}</span>
        </p>
        <UButton
          type="button"
          color="neutral"
          variant="ghost"
          :label="t('permissions.roles.undo')"
          :disabled="!hasChanges || saving"
          class="justify-center"
          @click="resetTicks"
        />
        <UButton
          type="button"
          color="primary"
          icon="i-lucide-save"
          :label="t('permissions.roles.save')"
          :disabled="!hasChanges"
          class="justify-center"
          @click="openConfirm('saveRole')"
        />
      </div>
    </template>

    <ConfirmModal
      v-model:open="confirmOpen"
      :status="confirmAction === 'saveRole' ? 'info' : 'warning'"
      :title="t(`permissions.confirm.${confirmAction}.title`, { name: roleName })"
      :description="t(`permissions.confirm.${confirmAction}.text`)"
      :confirm-label="t(`permissions.confirm.${confirmAction}.button`)"
      :cancel-label="confirmAction === 'discard' ? t('permissions.confirm.discard.keep') : undefined"
      :loading="saving"
      :error="confirmError"
      @confirm="onConfirm"
    />
  </div>
</template>

<script setup lang="ts">
// Imports
import ConfirmModal from '~/components/common/ConfirmModal.vue'
import PermissionTree from '~/components/permission/PermissionTree.vue'
import { usePermissionStore } from '~/store/permission'

// Constants
/** What the confirm dialog asks about; also its translation key: permissions.confirm.<action>. */
type ConfirmAction = 'saveRole' | 'discard'

const { t, locale } = useI18n()
const toast = useToast()
const store = usePermissionStore()

const SKELETON_ROWS = 6
const SUCCESS_TOAST_MS = 4000

// Hooks
onMounted(() => {
  void store.loadRoles()
})

// Refs
/** The ticks on screen; they become the role's permissions only after Save. */
const selectedCodes = ref<string[]>([])
/** Codes of the permissions whose children are shown. Empty = all closed, as the page starts. */
const expandedCodes = ref<string[]>([])
const saving = ref(false)
const confirmOpen = ref(false)
const confirmAction = ref<ConfirmAction>('saveRole')
const confirmError = ref<string | null>(null)
/** The role to show once "Discard your changes?" is confirmed. */
const nextRoleId = ref<number | null>(null)

// Computed
const roleItems = computed(() => store.roles.map(role => ({
  value: role.id,
  label: pickLocalizedName(role.name, role.nameEn, locale.value)
})))

const roleName = computed(() => roleItems.value.find(role => role.value === store.selectedRoleId)?.label ?? '')

/** Only switched-on permissions can be given to a role (design 4.7). */
const activePermissions = computed(() => (store.list ?? []).filter(permission => permission.active))
const tree = computed(() => buildPermissionTree(activePermissions.value))

const isReadOnly = computed(() => store.rolePermissions?.allPermissions === true)
const hasChanges = computed(() =>
  !!store.rolePermissions && !hasSameCodes(selectedCodes.value, store.rolePermissions.permissionCodes))
const hasFailed = computed(() =>
  store.rolesStatus === 'error' || store.rolePermissionsStatus === 'error' || store.listStatus === 'error')

// Watchers
// Another role was chosen, or this one was saved or reloaded: show what it has now.
watch(() => store.rolePermissions, resetTicks, { immediate: true })

// Functions
function onRoleChosen(roleId: number) {
  if (roleId === store.selectedRoleId) return
  if (hasChanges.value) {
    nextRoleId.value = roleId
    openConfirm('discard')
    return
  }
  void store.loadRolePermissions(roleId)
}

async function onConfirm() {
  if (confirmAction.value === 'saveRole') {
    await save()
    return
  }
  confirmOpen.value = false
  if (nextRoleId.value !== null) await store.loadRolePermissions(nextRoleId.value)
}

async function save() {
  if (store.selectedRoleId === null) return
  saving.value = true
  confirmError.value = null
  try {
    await store.saveRolePermissions(store.selectedRoleId, selectedCodes.value)
    confirmOpen.value = false
    toast.add({ title: t('permissions.toast.roleSaved'), color: 'success', icon: 'i-lucide-circle-check', duration: SUCCESS_TOAST_MS })
  } catch (error) {
    confirmError.value = t(rolePermissionsErrorKey(toProblem(error)))
  } finally {
    saving.value = false
  }
}

function tick(codes: string[], isOn: boolean) {
  selectedCodes.value = withPermissionCodes(selectedCodes.value, codes, isOn)
}

function resetTicks() {
  selectedCodes.value = [...(store.rolePermissions?.permissionCodes ?? [])]
}

/** The permission and everything below it. */
function branchCodes(code: string): string[] {
  return [...codesFrom(activePermissions.value, code)]
}

function isBranchTicked(code: string): boolean {
  return branchCodes(code).every(branchCode => selectedCodes.value.includes(branchCode))
}

function openConfirm(action: ConfirmAction) {
  confirmAction.value = action
  confirmError.value = null
  confirmOpen.value = true
}

function reload() {
  void store.loadList()
  void store.loadRoles()
}
</script>
