import { defineStore } from 'pinia'
import { usePermissionService } from '~/service/permission'
import { useRoleService } from '~/service/role'
import { useUserAccountService } from '~/service/userAccount'
import { useUserPermissionService } from '~/service/userPermission'
import type { PermissionLoadStatus } from '~/store/permission'
import type { RoleSummary } from '~/types/auth'
import type { PermissionResponse } from '~/types/permission'
import type { UserAccountSummary, UserPermissionsCreateRequest, UserPermissionsResponse } from '~/types/userPermission'

/**
 * Settings > User permissions: the extra permissions of single users (user-permission-api-design.md).
 * Errors from create / replace are thrown on to the component, which shows them.
 */
export const useUserPermissionStore = defineStore('userPermission', () => {
  const state = reactive({
    /** The users with their own permissions; null until the first load. */
    users: null as UserPermissionsResponse[] | null,
    /** The active permissions to tick, sorted by code. */
    permissions: [] as PermissionResponse[],
    accounts: [] as UserAccountSummary[],
    /** Only used to show a role's name instead of its code. */
    roles: [] as RoleSummary[],
    loadStatus: 'idle' as PermissionLoadStatus,
    /** The user picked in the create form, with what the role already gives. */
    pickedUser: null as UserPermissionsResponse | null,
    pickedUserStatus: 'idle' as PermissionLoadStatus
  })

  /** Counts picks: when another user is picked while waiting, the older answer is ignored. */
  let latestPick = 0

  // Computed
  const accountsToAdd = computed(() => accountsWithoutPermissions(state.accounts, state.users ?? []))

  /** Loads the users and everything the form needs. Keeps the old list on screen while loading. */
  async function load() {
    state.loadStatus = 'loading'
    try {
      const [users, permissions, accounts, roles] = await Promise.all([
        useUserPermissionService().list(),
        usePermissionService().list(true),
        useUserAccountService().options(),
        useRoleService().options()
      ])
      Object.assign(state, { users, permissions, accounts, roles })
      state.loadStatus = 'ready'
    } catch {
      // The page shows "couldn't load" with Try again; the reason doesn't change what the person can do.
      state.loadStatus = 'error'
    }
  }

  /** Loads what the picked user may do now, so the form can show what comes from the role. */
  async function pickUser(userAccountId: number) {
    const pick = ++latestPick
    state.pickedUser = null
    state.pickedUserStatus = 'loading'
    try {
      const user = await useUserPermissionService().getOne(userAccountId)
      if (pick !== latestPick) return
      state.pickedUser = user
      state.pickedUserStatus = 'ready'
    } catch {
      if (pick === latestPick) state.pickedUserStatus = 'error'
    }
  }

  function clearPickedUser() {
    latestPick++
    state.pickedUser = null
    state.pickedUserStatus = 'idle'
  }

  /** Gives a user permissions; they keep the ones they have. */
  async function create(body: UserPermissionsCreateRequest) {
    await useUserPermissionService().create(body)
    await load()
  }

  /** Makes the user's own permissions exactly this list; an empty list takes them all away. */
  async function replace(userAccountId: number, permissionCodes: string[]) {
    await useUserPermissionService().replace(userAccountId, permissionCodes)
    await load()
  }

  return { ...toRefs(state), accountsToAdd, load, pickUser, clearPickedUser, create, replace }
})
