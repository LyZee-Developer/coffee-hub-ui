import { defineStore } from 'pinia'
import { usePermissionService } from '~/service/permission'
import { useRoleService } from '~/service/role'
import type { PermissionLoadStatus } from '~/store/permission'
import type { PermissionResponse } from '~/types/permission'
import type { RoleRequest, RoleWithPermissions } from '~/types/role'

/**
 * Settings > Roles: the active roles and what each one may do (role-api-requests.md).
 * Errors from create / update / remove / replacePermissions are thrown on to the component, which shows them.
 */
export const useRoleStore = defineStore('role', () => {
  const state = reactive({
    /** The active roles, sorted by code; null until the first load. */
    roles: null as RoleWithPermissions[] | null,
    /** The active permissions to tick, sorted by code. */
    permissions: [] as PermissionResponse[],
    loadStatus: 'idle' as PermissionLoadStatus
  })

  /**
   * Loads the roles, what each may do, and the permissions to tick. Keeps the old list on screen while loading.
   * The API gives permissions one role at a time; a café has only a few roles, so they are asked all at once.
   */
  async function load() {
    state.loadStatus = 'loading'
    try {
      const roleService = useRoleService()
      const [roles, permissions] = await Promise.all([roleService.options(), usePermissionService().list(true)])
      state.roles = await Promise.all(roles.map(async role => ({
        ...role,
        permissions: await roleService.getPermissions(role.id)
      })))
      state.permissions = permissions
      state.loadStatus = 'ready'
    } catch {
      // The page shows "couldn't load" with Try again; the reason doesn't change what the person can do.
      state.loadStatus = 'error'
    }
  }

  async function create(body: RoleRequest) {
    await useRoleService().create(body)
    await load()
  }

  async function update(roleId: number, body: RoleRequest) {
    await useRoleService().update(roleId, body)
    await load()
  }

  async function remove(roleId: number) {
    await useRoleService().remove(roleId)
    await load()
  }

  /** Makes the role's permissions exactly this list; an empty list takes them all away. */
  async function replacePermissions(roleId: number, permissionCodes: string[]) {
    const permissions = await useRoleService().replacePermissions(roleId, permissionCodes)
    const role = state.roles?.find(item => item.id === roleId)
    if (role) role.permissions = permissions
  }

  return { ...toRefs(state), load, create, update, remove, replacePermissions }
})
