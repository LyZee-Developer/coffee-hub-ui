import { afterEach, describe, expect, it, vi } from 'vitest'
import { readStorage, removeStorage, writeStorage } from '~/utils/StorageUtils'

/** In-memory stand-in for the browser's Storage (tests run in Node, which has none). */
function createMemoryStorage(): Storage {
  const items = new Map<string, string>()
  return {
    get length() {
      return items.size
    },
    clear: () => items.clear(),
    getItem: key => items.get(key) ?? null,
    key: index => [...items.keys()][index] ?? null,
    removeItem: (key) => {
      items.delete(key)
    },
    setItem: (key, value) => {
      items.set(key, value)
    }
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('without a browser (server / SSR)', () => {
  it('reads the fallback, refuses writes and never throws', () => {
    expect(readStorage('sort', 'fullName,asc')).toBe('fullName,asc')
    expect(writeStorage('sort', 'email,asc')).toBe(false)
    expect(() => removeStorage('sort')).not.toThrow()
  })
})

describe('with a browser', () => {
  it('stores JSON under the coffee-hub: prefix and reads it back', () => {
    const localStorage = createMemoryStorage()
    vi.stubGlobal('window', { localStorage, sessionStorage: createMemoryStorage() })

    expect(writeStorage('filters', { role: 'CASHIER', page: 2 })).toBe(true)
    expect(localStorage.getItem('coffee-hub:filters')).toBe('{"role":"CASHIER","page":2}')
    expect(readStorage('filters', null)).toEqual({ role: 'CASHIER', page: 2 })
  })

  it('keeps local and session storage apart', () => {
    const sessionStorage = createMemoryStorage()
    vi.stubGlobal('window', { localStorage: createMemoryStorage(), sessionStorage })

    writeStorage('tab', 'list', 'session')
    expect(sessionStorage.getItem('coffee-hub:tab')).toBe('"list"')
    expect(readStorage('tab', 'none')).toBe('none')
  })

  it('removes values and falls back on broken JSON', () => {
    const localStorage = createMemoryStorage()
    vi.stubGlobal('window', { localStorage, sessionStorage: createMemoryStorage() })

    writeStorage('sort', 'email,asc')
    removeStorage('sort')
    expect(readStorage('sort', 'fallback')).toBe('fallback')

    localStorage.setItem('coffee-hub:broken', '{not json')
    expect(readStorage('broken', 'fallback')).toBe('fallback')
  })

  it('returns false when the browser refuses to store (quota full, blocked)', () => {
    const fullStorage = createMemoryStorage()
    fullStorage.setItem = () => {
      throw new Error('QuotaExceededError')
    }
    vi.stubGlobal('window', { localStorage: fullStorage, sessionStorage: createMemoryStorage() })

    expect(writeStorage('sort', 'email,asc')).toBe(false)
  })
})
