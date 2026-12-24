import { defineStore } from 'pinia'
import { usePermissionService } from '~/service/permission'
import { useRoleService } from '~/service/role'
import type { RoleSummary } from '~/types/auth'
import type {
  PermissionCreateRequest, PermissionResponse, PermissionUpdateRequest, RolePermissionsResponse
} from '~/types/permission'

/** Where a list is: nothing asked yet, loading, shown, or failed to load. */
export type PermissionLoadStatus = 'idle' | 'loading' | 'ready' | 'error'

/**
 * Settings > Permissions: the permissions, and what the chosen role may do (permission-api-design.md).
 * Errors from create / update / changeStatus / saveRolePermissions are thrown on to the component, which shows them.
 */
export const usePermissionStore = defineStore('permission', () => {
  const state = reactive({
    list: null as PermissionResponse[] | null,
    listStatus: 'idle' as PermissionLoadStatus,
    roles: [] as RoleSummary[],
    rolesStatus: 'idle' as PermissionLoadStatus,
    selectedRoleId: null as number | null,
    rolePermissions: null as RolePermissionsResponse | null,
    rolePermissionsStatus: 'idle' as PermissionLoadStatus
  })

  /**
   * Loads every permission, on and off, sorted by code. The API returns only one of the two per call (design 4.1).
   * Keeps the old list on screen while loading.
   */
  async function loadList() {
    state.listStatus = 'loading'
    try {
      const service = usePermissionService()
      const [active, inactive] = await Promise.all([service.list(true), service.list(false)])
      state.list = [...active, ...inactive].sort((first, second) => first.code.localeCompare(second.code))
      state.listStatus = 'ready'
    } catch {
      // The page shows "couldn't load" with Try again; the reason doesn't change what the person can do.
      state.listStatus = 'error'
    }
  }

  async function create(body: PermissionCreateRequest) {
    await usePermissionService().create(body)
    await reloadAfterChange()
  }

  async function update(code: string, body: PermissionUpdateRequest) {
    await usePermissionService().update(code, body)
    await loadList()
  }

  /** Switches a permission off (the app's "delete") or back on. */
  async function changeStatus(code: string, active: boolean) {
    await usePermissionService().changeStatus(code, active)
    await reloadAfterChange()
  }

  /** Loads the roles and shows the first one, unless one is already chosen. */
  async function loadRoles() {
    state.rolesStatus = 'loading'
    try {
      state.roles = await useRoleService().options()
      state.rolesStatus = 'ready'
    } catch {
      state.rolesStatus = 'error'
      return
    }
    const roleId = state.selectedRoleId ?? state.roles[0]?.id
    if (roleId !== undefined) await loadRolePermissions(roleId)
  }

  /** Chooses a role and loads what it may do. */
  async function loadRolePermissions(roleId: number) {
    if (roleId !== state.selectedRoleId) state.rolePermissions = null
    state.selectedRoleId = roleId
    state.rolePermissionsStatus = 'loading'
    try {
      const answer = await useRoleService().getPermissions(roleId)
      // Another role was chosen while waiting: its own answer will fill the screen.
      if (state.selectedRoleId !== roleId) return
      state.rolePermissions = answer
      state.rolePermissionsStatus = 'ready'
    } catch {
      if (state.selectedRoleId === roleId) state.rolePermissionsStatus = 'error'
    }
  }

  async function saveRolePermissions(roleId: number, permissionCodes: string[]) {
    state.rolePermissions = await useRoleService().replacePermissions(roleId, permissionCodes)
  }

  /**
   * Which permissions are on has changed, and so has what the chosen role may do: it loses one that is switched off,
   * gets it back when it is on again, and ADMIN / OWNER get every new one. Without this reload,
   * saving the role's old list would take a returned permission away.
   */
  async function reloadAfterChange() {
    await loadList()
    if (state.selectedRoleId !== null) await loadRolePermissions(state.selectedRoleId)
  }

  return {
    ...toRefs(state), loadList, create, update, changeStatus, loadRoles, loadRolePermissions, saveRolePermissions
  }
})
