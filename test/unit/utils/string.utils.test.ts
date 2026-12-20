import { describe, expect, it } from 'vitest'
import {
  capitalize,
  getInitials,
  getUtf8ByteLength,
  isBlank,
  normalizeWhitespace,
  pluralize,
  slugify,
  splitIntoCharacters,
  toTitleCase,
  truncate
} from '~/utils/StringUtils'

describe('isBlank', () => {
  it('treats null, undefined, empty and spaces as blank', () => {
    expect(isBlank(null)).toBe(true)
    expect(isBlank(undefined)).toBe(true)
    expect(isBlank('')).toBe(true)
    expect(isBlank(' \t\n')).toBe(true)
  })

  it('treats any visible character as not blank', () => {
    expect(isBlank(' a ')).toBe(false)
  })
})

describe('normalizeWhitespace', () => {
  it('trims and collapses inner whitespace to one space', () => {
    expect(normalizeWhitespace('  Dara   Lim \n')).toBe('Dara Lim')
  })
})

describe('capitalize / toTitleCase', () => {
  it('upper-cases only the first letter', () => {
    expect(capitalize('riverside branch')).toBe('Riverside branch')
    expect(capitalize('')).toBe('')
  })

  it('title-cases every word', () => {
    expect(toTitleCase('city  CENTRE kiosk')).toBe('City Centre Kiosk')
  })
})

describe('truncate', () => {
  it('keeps short text as it is', () => {
    expect(truncate('Kiosk', 10)).toBe('Kiosk')
  })

  it('cuts long text and counts the ellipsis in the limit', () => {
    const result = truncate('Riverside Coffee', 10)
    expect(result).toBe('Riverside…')
    expect(result.length).toBe(10)
  })
})

describe('getInitials', () => {
  it('uses the first and last word', () => {
    expect(getInitials('Dara Lim')).toBe('DL')
    expect(getInitials('sokha chan pov')).toBe('SP')
  })

  it('gives one letter for one word and nothing for blank text', () => {
    expect(getInitials('Sokha')).toBe('S')
    expect(getInitials('   ')).toBe('')
  })
})

describe('slugify', () => {
  it('removes accents and joins words with dashes', () => {
    expect(slugify('Café Riverside #2')).toBe('cafe-riverside-2')
    expect(slugify('  --Hello  World--  ')).toBe('hello-world')
  })
})

describe('pluralize', () => {
  it('picks singular for 1 and plural otherwise', () => {
    expect(pluralize(1, 'employee')).toBe('1 employee')
    expect(pluralize(0, 'employee')).toBe('0 employees')
    expect(pluralize(2, 'person', 'people')).toBe('2 people')
  })
})

describe('getUtf8ByteLength', () => {
  it('counts bytes, not characters', () => {
    expect(getUtf8ByteLength('abc')).toBe(3)
    expect(getUtf8ByteLength('é')).toBe(2)
    expect(getUtf8ByteLength('ក')).toBe(3) // Khmer letter
  })
})

describe('splitIntoCharacters', () => {
  it('keeps Khmer vowels with their letter', () => {
    expect(splitIntoCharacters('ចូល')).toEqual(['ចូ', 'ល'])
  })

  it('splits Latin text by letter', () => {
    expect(splitIntoCharacters('Hi!')).toEqual(['H', 'i', '!'])
  })
})
