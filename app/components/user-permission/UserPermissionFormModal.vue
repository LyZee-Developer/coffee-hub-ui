<!--
  Give a user extra permissions, or change them (user-permission-api-design.md, 3.2 and 3.5).
  Creating: pick a user first; the tick list appears once the parent has loaded what the role already gives.
  Editing: the user is fixed and only the ticks change.
  Presentational: it checks the rules and emits; the parent component loads, saves and passes errors back.
-->
<template>
  <UModal
    :open="open"
    :title="isEditing ? t('userPermissions.form.editTitle') : t('userPermissions.form.createTitle')"
    :description="t('userPermissions.form.description')"
    :dismissible="!saving"
    :ui="{ content: 'sm:max-w-lg' }"
    @update:open="value => emit('update:open', value)"
  >
    <template #body>
      <UAlert
        v-if="hasNoUsers"
        color="info"
        variant="subtle"
        icon="i-lucide-users"
        :title="t('userPermissions.form.noUsersTitle')"
        :description="t('userPermissions.form.noUsersText')"
      />
      <UForm
        v-else
        :id="FORM_ID"
        ref="form"
        v-slot="{ errors }"
        :state="state"
        :validate="validate"
        :validate-on="[]"
        class="flex flex-col gap-4"
        @submit="onSubmit"
      >
        <UAlert
          v-if="banner"
          role="alert"
          color="error"
          variant="subtle"
          icon="i-lucide-circle-alert"
          :title="banner"
        />

        <div
          v-if="isEditing && user"
          class="flex items-center gap-3 rounded-lg bg-elevated/60 px-3 py-2"
        >
          <UAvatar
            :alt="user.fullNameEn ?? user.fullName"
            class="shrink-0"
          />
          <div class="min-w-0">
            <p class="break-words text-sm font-medium text-highlighted">
              {{ pickLocalizedName(user.fullName, user.fullNameEn, locale) }}
            </p>
            <p class="break-words text-caption text-muted">
              {{ user.username }} · {{ userRoleLabel(user.roleCode, roleNames, t('employees.noRole')) }}
            </p>
          </div>
        </div>
        <UFormField
          v-else
          :label="t('userPermissions.form.user')"
          :help="t('userPermissions.form.userHelp')"
          name="userAccountId"
          required
        >
          <USelectMenu
            v-model="state.userAccountId"
            :items="accountItems"
            value-key="id"
            :filter-fields="['label', 'description']"
            :search-input="{ placeholder: t('userPermissions.form.userSearch') }"
            :placeholder="t('userPermissions.form.userPlaceholder')"
            :disabled="saving"
            icon="i-lucide-user"
            class="w-full"
            @update:model-value="onUserPicked"
          >
            <template #empty>
              {{ t('userPermissions.page.noMatchTitle') }}
            </template>
          </USelectMenu>
        </UFormField>

        <UserPermissionPicker
          v-if="user"
          :permissions="permissions"
          :selected-codes="state.tickedCodes"
          :role-codes="user.roleAllowedCodes"
          :disabled="saving"
          :error="errors.find(error => error.name === 'tickedCodes')?.message ?? null"
          @update:selected-codes="onTicked"
        />
        <UAlert
          v-else-if="userStatus === 'error'"
          color="error"
          variant="subtle"
          icon="i-lucide-circle-alert"
          :title="t('userPermissions.errors.userLoadFailed')"
          :actions="[{ label: t('common.tryAgain'), color: 'neutral', variant: 'soft', icon: 'i-lucide-rotate-cw', onClick: onUserPicked }]"
        />
        <div
          v-else-if="userStatus === 'loading'"
          class="flex flex-col gap-2"
        >
          <USkeleton
            v-for="row in SKELETON_ROWS"
            :key="row"
            class="h-10 w-full"
          />
        </div>
        <p
          v-else
          class="rounded-lg px-3 py-6 text-center text-sm text-muted ring ring-default"
        >
          {{ t('userPermissions.form.chooseUserFirst') }}
        </p>
      </UForm>
    </template>

    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton
          type="button"
          color="neutral"
          variant="ghost"
          :label="t('permissions.form.cancel')"
          :disabled="saving"
          @click="emit('update:open', false)"
        />
        <UButton
          v-if="!hasNoUsers"
          type="submit"
          :form="FORM_ID"
          color="primary"
          :loading="saving"
          :disabled="isSubmitDisabled"
          :label="isEditing ? t('permissions.form.save') : t('userPermissions.form.give')"
        />
      </div>
    </template>
  </UModal>
</template>

<script lang="ts">
import type { FormError } from '@nuxt/ui'
import UserPermissionPicker from '~/components/user-permission/UserPermissionPicker.vue'
import type { PermissionLoadStatus } from '~/store/permission'
import type { PermissionResponse } from '~/types/permission'
import type { UserAccountSummary, UserPermissionsResponse } from '~/types/userPermission'

interface UserPermissionFormValues {
  userAccountId: number | undefined
  tickedCodes: string[]
}
</script>

<script setup lang="ts">
// Constants
const props = defineProps<{
  open: boolean
  isEditing: boolean
  /** The user being edited, or the picked one once it is loaded. */
  user: UserPermissionsResponse | null
  /** Loading state of the picked user; not used when editing. */
  userStatus: PermissionLoadStatus
  /** The users to pick from. */
  accounts: UserAccountSummary[]
  /** Every active permission. */
  permissions: PermissionResponse[]
  /** The role's name in the current language, by its code. */
  roleNames: Record<string, string>
  saving: boolean
  /** Already translated; null when there is no problem. */
  banner: string | null
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  /** Load what this user may do. */
  'pick-user': [userAccountId: number]
  'submit': [userAccountId: number, permissionCodes: string[]]
}>()

const { t, locale } = useI18n()
const form = useTemplateRef('form')

const FORM_ID = 'user-permission-form'
const SKELETON_ROWS = 4

// Refs
const state = reactive<UserPermissionFormValues>({ userAccountId: undefined, tickedCodes: [] })

// Computed
const hasNoUsers = computed(() => !props.isEditing && props.accounts.length === 0)

const accountItems = computed(() => props.accounts.map(account => ({
  id: account.id,
  label: pickLocalizedName(account.fullName, account.fullNameEn, locale.value),
  description: `${account.username} · ${userRoleLabel(account.roleCode, props.roleNames, t('employees.noRole'))}`
})))

/** Editing needs a change to save; creating waits until the picked user is loaded. */
const isSubmitDisabled = computed(() => {
  if (props.isEditing) return !props.user || hasSameCodes(state.tickedCodes, props.user.permissionCodes)
  return props.userStatus === 'loading' || props.userStatus === 'error'
})

// Watchers
watch(() => props.open, (isOpen) => {
  if (!isOpen) return
  state.userAccountId = undefined
  state.tickedCodes = [...(props.user?.permissionCodes ?? [])]
  form.value?.clear()
})

// Another user was picked: start with what that user has.
watch(() => props.user, (user) => {
  state.tickedCodes = [...(user?.permissionCodes ?? [])]
})

// Functions
function onUserPicked() {
  form.value?.clear()
  if (state.userAccountId !== undefined) emit('pick-user', state.userAccountId)
}

function onTicked(codes: string[]) {
  state.tickedCodes = codes
  form.value?.clear('tickedCodes')
}

function onSubmit() {
  if (props.user) emit('submit', props.user.userAccountId, state.tickedCodes)
}

/** An edit may end with no ticks: that takes every extra permission away, and the parent asks first. */
function validate(values: Partial<UserPermissionFormValues>): FormError[] {
  if (props.isEditing) return []
  if (values.userAccountId === undefined) {
    return [{ name: 'userAccountId', message: t('userPermissions.errors.userRequired') }]
  }
  if (!values.tickedCodes?.length) {
    return [{ name: 'tickedCodes', message: t('userPermissions.errors.permissionsRequired') }]
  }
  return []
}
</script>
