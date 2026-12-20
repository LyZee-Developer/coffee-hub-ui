import { toRaw } from 'vue'
/**
 * Object helpers. Pure functions that return new objects and never change the one you pass in.
 * For a deep copy use the built-in `structuredClone(value)`; no helper is needed.
 */

/**
 * True for `{}`-style objects (not arrays, dates, null or class instances).
 * @example isPlainObject({ a: 1 }) // true
 * @example isPlainObject([1]) // false
 */
export function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== 'object') return false
  const prototype = Object.getPrototypeOf(value)
  return prototype === Object.prototype || prototype === null
}

/**
 * Copy with only the listed keys.
 * @example pick({ id: 1, name: 'Dara', email: 'd@x.com' }, ['id', 'name']) // { id: 1, name: 'Dara' }
 */
export function pick<T extends object, K extends keyof T>(source: T, keys: readonly K[]): Pick<T, K> {
  const result = {} as Pick<T, K>
  for (const key of keys) {
    if (key in source) result[key] = source[key]
  }
  return result
}

/**
 * Copy without the listed keys.
 * @example omit({ id: 1, name: 'Dara', password: 'x' }, ['password']) // { id: 1, name: 'Dara' }
 */
export function omit<T extends object, K extends keyof T>(source: T, keys: readonly K[]): Omit<T, K> {
  const keysToDrop = new Set<PropertyKey>(keys)
  const keptEntries = Object.entries(source).filter(([key]) => !keysToDrop.has(key))
  return Object.fromEntries(keptEntries) as Omit<T, K>
}

/**
 * Copy without keys whose value is `undefined`, `null` or blank text (e.g. before building a query).
 * `0` and `false` are kept: they are real values.
 * @example removeEmptyValues({ search: '', role: 'CASHIER', page: 0, branchId: null }) // { role: 'CASHIER', page: 0 }
 */
export function removeEmptyValues<T extends object>(source: T): Partial<T> {
  const result: Partial<T> = {}
  for (const key of typedKeys(source)) {
    const value = source[key]
    const isEmpty = value === undefined || value === null || (typeof value === 'string' && value.trim() === '')
    if (!isEmpty) result[key] = value
  }
  return result
}

/**
 * `Object.keys` that keeps the key type, for objects you built yourself (not for API data with extra keys).
 * @example typedKeys({ a: 1, b: 2 }) // ['a', 'b'] typed as ('a' | 'b')[]
 */
export function typedKeys<T extends object>(source: T): (keyof T)[] {
  return Object.keys(source) as (keyof T)[]
}

/**
 * Compares by value: primitives, arrays, plain objects and dates, nested at any depth.
 * Key order doesn't matter. Use it for "did the form change?" checks.
 * @example isDeepEqual({ a: [1, 2] }, { a: [1, 2] }) // true
 * @example isDeepEqual({ a: 1 }, { a: '1' }) // false
 */
export function isDeepEqual(first: unknown, second: unknown): boolean {
  if (Object.is(first, second)) return true
  if (first instanceof Date && second instanceof Date) return first.getTime() === second.getTime()
  if (Array.isArray(first) && Array.isArray(second)) {
    return first.length === second.length && first.every((item, index) => isDeepEqual(item, second[index]))
  }
  if (isPlainObject(first) && isPlainObject(second)) {
    const firstKeys = Object.keys(first)
    if (firstKeys.length !== Object.keys(second).length) return false
    return firstKeys.every(key => Object.hasOwn(second, key) && isDeepEqual(first[key], second[key]))
  }
  return false
}

/**
 * A full copy that shares nothing with the original, e.g. a form's starting values taken from a store.
 * `toRaw` first, because `structuredClone` cannot copy Vue's reactive proxies.
 * @example const form = reactive(deepClone(employeeStore.selected))
 */
export function deepClone<T>(value: T): T {
  return structuredClone(toRaw(value))
}

/**
 * True when the object has no own keys.
 * @example isEmptyObject({}) // true
 */
export function isEmptyObject(value: object): boolean {
  return Object.keys(value).length === 0
}

/**
 * Only the fields whose value changed, e.g. to enable a Save button or show what was edited.
 * @example getChangedFields({ name: 'A', phone: '1' }, { name: 'B', phone: '1' }) // { name: 'B' }
 */
export function getChangedFields<T extends object>(original: T, current: T): Partial<T> {
  const changed: Partial<T> = {}
  for (const key of typedKeys(current)) {
    if (!isDeepEqual(original[key], current[key])) changed[key] = current[key]
  }
  return changed
}

/**
 * `Object.entries` with the object's own key and value types.
 * @example typedEntries({ OWNER: 1, CASHIER: 4 }) // [['OWNER', 1], ['CASHIER', 4]]
 */
export function typedEntries<T extends object>(source: T): [keyof T, T[keyof T]][] {
  return Object.entries(source) as [keyof T, T[keyof T]][]
}

/**
 * A new object with every value converted, keeping the keys.
 * @example mapValues({ a: 1, b: 2 }, value => value * 10) // { a: 10, b: 20 }
 */
export function mapValues<K extends PropertyKey, V, R>(source: Record<K, V>, convert: (value: V, key: K) => R): Record<K, R> {
  const result = {} as Record<K, R>
  for (const [key, value] of typedEntries(source)) {
    result[key as K] = convert(value as V, key as K)
  }
  return result
}
