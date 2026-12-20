import { describe, expect, it } from 'vitest'
import {
  chunk,
  groupBy,
  isNonEmptyArray,
  partition,
  replaceById,
  sortBy,
  sumBy,
  toggleItem,
  uniqueBy
} from '~/utils/ArrayUtils'

const branches = [
  { id: 2, name: 'riverside' },
  { id: 1, name: 'Airport Kiosk' },
  { id: 3, name: 'Branch 10' },
  { id: 4, name: 'Branch 2' }
]

describe('isNonEmptyArray', () => {
  it('is true only for arrays with items', () => {
    expect(isNonEmptyArray([1])).toBe(true)
    expect(isNonEmptyArray([])).toBe(false)
    expect(isNonEmptyArray(null)).toBe(false)
  })
})

describe('uniqueBy', () => {
  it('keeps the first item per key', () => {
    const items = [{ id: 1, v: 'a' }, { id: 1, v: 'b' }, { id: 2, v: 'c' }]
    expect(uniqueBy(items, item => item.id)).toEqual([{ id: 1, v: 'a' }, { id: 2, v: 'c' }])
  })
})

describe('groupBy', () => {
  it('groups in order', () => {
    const people = [{ role: 'CASHIER', n: 1 }, { role: 'OWNER', n: 2 }, { role: 'CASHIER', n: 3 }]
    expect(groupBy(people, person => person.role)).toEqual({
      CASHIER: [{ role: 'CASHIER', n: 1 }, { role: 'CASHIER', n: 3 }],
      OWNER: [{ role: 'OWNER', n: 2 }]
    })
  })
})

describe('sortBy', () => {
  it('sorts text naturally and ignores case, without changing the input', () => {
    const sorted = sortBy(branches, branch => branch.name)
    expect(sorted.map(branch => branch.name)).toEqual(['Airport Kiosk', 'Branch 2', 'Branch 10', 'riverside'])
    expect(branches[0]?.name).toBe('riverside')
  })

  it('sorts numbers descending', () => {
    expect(sortBy(branches, branch => branch.id, 'desc').map(branch => branch.id)).toEqual([4, 3, 2, 1])
  })
})

describe('chunk', () => {
  it('splits into pieces', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]])
    expect(chunk([], 3)).toEqual([])
  })

  it('refuses a size below 1', () => {
    expect(() => chunk([1], 0)).toThrow(RangeError)
  })
})

describe('partition / toggleItem / sumBy', () => {
  it('splits by a test', () => {
    expect(partition([1, 2, 3, 4], n => n % 2 === 0)).toEqual([[2, 4], [1, 3]])
  })

  it('adds or removes an item', () => {
    expect(toggleItem([1, 2], 2)).toEqual([1])
    expect(toggleItem([1], 2)).toEqual([1, 2])
  })

  it('sums a value per item', () => {
    expect(sumBy([{ qty: 2 }, { qty: 3 }], line => line.qty)).toBe(5)
    expect(sumBy([], () => 1)).toBe(0)
  })
})

describe('replaceById', () => {
  it('swaps the matching item only', () => {
    const updated = { id: 1, name: 'Airport' }
    expect(replaceById(branches, updated)[1]).toBe(updated)
    expect(replaceById(branches, { id: 99, name: 'x' })).toEqual(branches)
  })
})
