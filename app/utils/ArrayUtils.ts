/**
 * Array helpers. Pure functions that never change the array you pass in: they return a new one.
 */

/** Direction for `sortBy`. */
export type SortDirection = 'asc' | 'desc'

/**
 * True when the value is an array with at least one item; TypeScript then knows `items[0]` exists.
 * @example isNonEmptyArray([1]) // true
 * @example isNonEmptyArray([]) // false
 */
export function isNonEmptyArray<T>(value: readonly T[] | null | undefined): value is [T, ...T[]] {
  return Array.isArray(value) && value.length > 0
}

/**
 * Keeps the first item for each key.
 * @example uniqueBy([{ id: 1 }, { id: 1 }, { id: 2 }], item => item.id) // [{ id: 1 }, { id: 2 }]
 */
export function uniqueBy<T, K>(items: readonly T[], getKey: (item: T) => K): T[] {
  const seen = new Set<K>()
  const result: T[] = []
  for (const item of items) {
    const key = getKey(item)
    if (seen.has(key)) continue
    seen.add(key)
    result.push(item)
  }
  return result
}

/**
 * Groups items by key, keeping their order inside each group.
 * @example groupBy(employees, employee => employee.role) // { OWNER: [...], CASHIER: [...] }
 */
export function groupBy<T, K extends PropertyKey>(items: readonly T[], getKey: (item: T) => K): Partial<Record<K, T[]>> {
  const groups: Partial<Record<K, T[]>> = {}
  for (const item of items) {
    const key = getKey(item)
    const group = groups[key] ?? []
    group.push(item)
    groups[key] = group
  }
  return groups
}

/**
 * Sorted copy. Text is compared like people read it ('a' and 'A' together, '2' before '10').
 * Equal values keep their original order.
 * @example sortBy(branches, branch => branch.name) // A-Z
 * @example sortBy(employees, employee => employee.createdAt, 'desc') // newest first
 */
export function sortBy<T>(items: readonly T[], getValue: (item: T) => string | number, direction: SortDirection = 'asc'): T[] {
  const order = direction === 'asc' ? 1 : -1
  return [...items].sort((first, second) => order * compareValues(getValue(first), getValue(second)))
}

/**
 * Splits into pieces of `size` items; the last piece may be shorter.
 * @example chunk([1, 2, 3, 4, 5], 2) // [[1, 2], [3, 4], [5]]
 */
export function chunk<T>(items: readonly T[], size: number): T[][] {
  if (!Number.isInteger(size) || size < 1) throw new RangeError('chunk size must be a whole number of 1 or more')
  const pieces: T[][] = []
  for (let start = 0; start < items.length; start += size) {
    pieces.push(items.slice(start, start + size))
  }
  return pieces
}

/**
 * Splits into [items that pass, items that don't].
 * @example partition([1, 2, 3, 4], n => n % 2 === 0) // [[2, 4], [1, 3]]
 */
export function partition<T>(items: readonly T[], passes: (item: T) => boolean): [T[], T[]] {
  const passed: T[] = []
  const failed: T[] = []
  for (const item of items) {
    if (passes(item)) passed.push(item)
    else failed.push(item)
  }
  return [passed, failed]
}

/**
 * Adds the item when missing, removes it when present (a checkbox list's selection).
 * @example toggleItem([1, 2], 2) // [1]
 * @example toggleItem([1], 2) // [1, 2]
 */
export function toggleItem<T>(items: readonly T[], item: T): T[] {
  return items.includes(item) ? items.filter(existing => existing !== item) : [...items, item]
}

/**
 * Sum of a number taken from each item. For money use `sumMoney` from CurrencyUtils.
 * @example sumBy([{ qty: 2 }, { qty: 3 }], line => line.qty) // 5
 */
export function sumBy<T>(items: readonly T[], getValue: (item: T) => number): number {
  return items.reduce((total, item) => total + getValue(item), 0)
}

/**
 * Copy where the item with the same `id` is replaced (e.g. a row updated by the API).
 * Items with other ids stay; if no item matches, the copy is unchanged.
 * @example replaceById(employees, updatedEmployee)
 */
export function replaceById<T extends { id: number | string }>(items: readonly T[], updated: T): T[] {
  return items.map(item => (item.id === updated.id ? updated : item))
}

function compareValues(first: string | number, second: string | number): number {
  if (typeof first === 'number' && typeof second === 'number') return first - second
  return String(first).localeCompare(String(second), undefined, { numeric: true, sensitivity: 'base' })
}

/**
 * Copy without duplicates, keeping the first of each.
 * @example unique([3, 1, 3, 2]) // [3, 1, 2]
 */
export function unique<T>(items: readonly T[]): T[] {
  return [...new Set(items)]
}

/**
 * The last item, or `undefined` for an empty array.
 * @example lastItem([1, 2, 3]) // 3
 */
export function lastItem<T>(items: readonly T[]): T | undefined {
  return items[items.length - 1]
}

/**
 * A `Map` from key to item, for fast lookups (a later item with the same key wins).
 * @example keyBy(branches, branch => branch.id).get(7) // the branch with id 7
 */
export function keyBy<T, K>(items: readonly T[], getKey: (item: T) => K): Map<K, T> {
  return new Map(items.map(item => [getKey(item), item]))
}

/**
 * How many items have each key.
 * @example countBy(employees, employee => employee.role) // { OWNER: 1, CASHIER: 4 }
 */
export function countBy<T, K extends PropertyKey>(items: readonly T[], getKey: (item: T) => K): Partial<Record<K, number>> {
  const counts: Partial<Record<K, number>> = {}
  for (const item of items) {
    const key = getKey(item)
    counts[key] = (counts[key] ?? 0) + 1
  }
  return counts
}

/**
 * The item with this `id`, or `undefined`.
 * @example findById(employees, 12)
 */
export function findById<T extends { id: number | string }>(items: readonly T[], id: T['id']): T | undefined {
  return items.find(item => item.id === id)
}

/**
 * Copy without the item that has this `id`.
 * @example removeById(employees, 12)
 */
export function removeById<T extends { id: number | string }>(items: readonly T[], id: T['id']): T[] {
  return items.filter(item => item.id !== id)
}

/**
 * Copy where the item with the same `id` is replaced, or added at the end when it is new.
 * @example upsertById(employees, savedEmployee)
 */
export function upsertById<T extends { id: number | string }>(items: readonly T[], item: T): T[] {
  return findById(items, item.id) ? replaceById(items, item) : [...items, item]
}

/**
 * Items of `first` that are also in `second`, in `first`'s order.
 * @example intersection([1, 2, 3], [3, 1]) // [1, 3]
 */
export function intersection<T>(first: readonly T[], second: readonly T[]): T[] {
  const secondSet = new Set(second)
  return first.filter(item => secondSet.has(item))
}

/**
 * Items of `first` that are NOT in `second` (e.g. branches that were removed).
 * @example difference([1, 2, 3], [2]) // [1, 3]
 */
export function difference<T>(first: readonly T[], second: readonly T[]): T[] {
  const secondSet = new Set(second)
  return first.filter(item => !secondSet.has(item))
}

/**
 * True when both arrays hold the same items, in any order (e.g. "did the selected branches change?").
 * @example haveSameItems([1, 2], [2, 1]) // true
 */
export function haveSameItems<T>(first: readonly T[], second: readonly T[]): boolean {
  const firstSet = new Set(first)
  const secondSet = new Set(second)
  return firstSet.size === secondSet.size && [...firstSet].every(item => secondSet.has(item))
}

/**
 * Copy with one item moved to another position (drag-and-drop reordering).
 * @example moveItem(['a', 'b', 'c'], 0, 2) // ['b', 'c', 'a']
 */
export function moveItem<T>(items: readonly T[], fromIndex: number, toIndex: number): T[] {
  const isValidIndex = (index: number) => Number.isInteger(index) && index >= 0 && index < items.length
  if (!isValidIndex(fromIndex) || !isValidIndex(toIndex)) throw new RangeError('moveItem index is outside the array')
  const result = [...items]
  const [moved] = result.splice(fromIndex, 1) as [T]
  result.splice(toIndex, 0, moved)
  return result
}

/**
 * Whole numbers from `start` up to, but not including, `end`.
 * @example range(1, 4) // [1, 2, 3]
 */
export function range(start: number, end: number): number[] {
  return Array.from({ length: Math.max(0, end - start) }, (_, index) => start + index)
}

/**
 * The item with the smallest value, or `undefined` for an empty array.
 * @example minBy(branches, branch => branch.openedYear)
 */
export function minBy<T>(items: readonly T[], getValue: (item: T) => number): T | undefined {
  return items.reduce<T | undefined>((best, item) => (best === undefined || getValue(item) < getValue(best) ? item : best), undefined)
}

/**
 * The item with the biggest value, or `undefined` for an empty array.
 * @example maxBy(lines, line => line.quantity)
 */
export function maxBy<T>(items: readonly T[], getValue: (item: T) => number): T | undefined {
  return items.reduce<T | undefined>((best, item) => (best === undefined || getValue(item) > getValue(best) ? item : best), undefined)
}
