import { USERNAME_PATTERN } from '~/constant/UserAccountConstant'
import type { UserAccountResponse } from '~/types/userAccount'

/** What a login can do now; also the translation key of its badge: userAccounts.status.<status>. */
export type UserAccountStatus = 'active' | 'locked' | 'disabled'

/** Why a username is refused, or null when it is fine. The form turns it into a translated message. */
export type UsernameProblem = 'required' | 'invalid'

/**
 * Switched off wins over locked: such a login stays closed even after the lock ends.
 * @example userAccountStatus({ enabled: false, locked: true }) // 'disabled'
 */
export function userAccountStatus(account: Pick<UserAccountResponse, 'enabled' | 'locked'>): UserAccountStatus {
  if (!account.enabled) return 'disabled'
  return account.locked ? 'locked' : 'active'
}

/**
 * The username as the server saves it: lower case, without spaces around it.
 * @example normalizeUsername(' Neang@2026 ') // 'neang@2026'
 */
export function normalizeUsername(username: string): string {
  return username.trim().toLowerCase()
}

/** @example usernameProblem('sok.dara') // 'invalid' */
export function usernameProblem(username: string): UsernameProblem | null {
  const normalized = normalizeUsername(username)
  if (!normalized) return 'required'
  return USERNAME_PATTERN.test(normalized) ? null : 'invalid'
}
