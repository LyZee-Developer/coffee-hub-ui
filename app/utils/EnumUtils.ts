/**
 * Helpers for the fixed value lists the API uses ('OWNER' | 'MANAGER' | 'CASHIER', 'ACTIVE' | 'INACTIVE' ...).
 * In TypeScript these are string unions plus a `const` array of the allowed values.
 */

/** One choice for `USelect` / `URadioGroup`. */
export interface SelectOption<T extends string> {
  label: string
  value: T
}

/**
 * True when the value is one of the allowed ones; TypeScript then knows its type.
 * @example if (isOneOf(query.role, ROLES)) filters.role = query.role
 */
export function isOneOf<T extends string>(value: unknown, allowed: readonly T[]): value is T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value)
}

/**
 * The value when it is allowed, otherwise `fallback` (e.g. a broken URL value).
 * @example parseOneOf(route.query.status, ['ACTIVE', 'INACTIVE'], 'ACTIVE')
 */
export function parseOneOf<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return isOneOf(value, allowed) ? value : fallback
}

/**
 * Options for a select, in the order of `values`.
 * @example toSelectOptions(['MANAGER', 'CASHIER'], EMPLOYEE_ROLE_LABELS) // [{ label: 'Manager', value: 'MANAGER' }, ...]
 */
export function toSelectOptions<T extends string>(values: readonly T[], labels: Record<T, string>): SelectOption<T>[] {
  return values.map(value => ({ label: labels[value], value }))
}

/**
 * The label for a value, or `fallback` when the value is missing.
 * @example getLabel(EMPLOYEE_ROLE_LABELS, employee.role) // 'Cashier'
 */
export function getLabel<T extends string>(labels: Record<T, string>, value: T | null | undefined, fallback = ''): string {
  return value ? labels[value] : fallback
}
