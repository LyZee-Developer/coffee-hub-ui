import type { EmployeeRole } from '~/types/auth'
import { getInitials } from './StringUtils'

/**
 * Display helpers for employee screens (Feature 2 ui-spec 4.1, 4.2). Pure formatting, no data access.
 * Date formatting (formatClockTime, formatShortDate, formatDateTime) lives in `DateUtils.ts`.
 */

/**
 * Translation keys for each role (texts in i18n/locales/<code>/app.json); show them with `t(...)`.
 * Role is plain text in lists and forms, never a coloured chip (it is not a status).
 */
export const EMPLOYEE_ROLE_LABELS: Record<EmployeeRole, string> = {
  OWNER: 'roles.owner',
  MANAGER: 'roles.manager',
  CASHIER: 'roles.cashier'
}

/** "Dara Lim" -> "DL", "Sokha" -> "S". Decorative only (avatars are aria-hidden). */
export function personInitials(fullName: string): string {
  return getInitials(fullName)
}
