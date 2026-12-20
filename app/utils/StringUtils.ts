/**
 * Text helpers. Pure functions: no browser APIs, safe anywhere (client, server, tests).
 * Nuxt auto-imports every export from `app/utils`, so names here must be unique in the app.
 */

/**
 * True for `null`, `undefined`, `''` and text made only of spaces.
 * @example isBlank('   ') // true
 * @example isBlank('Dara') // false
 */
export function isBlank(text: string | null | undefined): boolean {
  return !text || text.trim() === ''
}

/**
 * Trims and turns every run of spaces, tabs or newlines into one space.
 * @example normalizeWhitespace('  Dara   Lim \n') // 'Dara Lim'
 */
export function normalizeWhitespace(text: string): string {
  return text.trim().replace(/\s+/g, ' ')
}

/**
 * Upper-cases the first letter and leaves the rest as it is.
 * @example capitalize('riverside branch') // 'Riverside branch'
 */
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/**
 * Upper-cases the first letter of every word and lower-cases the rest.
 * @example toTitleCase('city CENTRE kiosk') // 'City Centre Kiosk'
 */
export function toTitleCase(text: string): string {
  return normalizeWhitespace(text)
    .toLowerCase()
    .split(' ')
    .map(capitalize)
    .join(' ')
}

/**
 * Shortens text to `maxLength` characters, ending with `ellipsis` when it was cut.
 * The ellipsis counts toward `maxLength`.
 * @example truncate('Riverside Coffee', 10) // 'Riverside…'
 * @example truncate('Kiosk', 10) // 'Kiosk'
 */
export function truncate(text: string, maxLength: number, ellipsis = '…'): string {
  if (text.length <= maxLength) return text
  const keepLength = Math.max(0, maxLength - ellipsis.length)
  return text.slice(0, keepLength).trimEnd() + ellipsis
}

/**
 * Initials of the first and last word, upper case. One word gives one letter.
 * Used for avatar circles (decorative only).
 * @example getInitials('Dara Lim') // 'DL'
 * @example getInitials('Sokha Chan Pov') // 'SP'
 * @example getInitials('Sokha') // 'S'
 */
export function getInitials(fullName: string): string {
  const words = fullName.trim().split(/\s+/).filter(Boolean)
  const first = words[0]?.charAt(0) ?? ''
  const last = words.length > 1 ? (words[words.length - 1]?.charAt(0) ?? '') : ''
  return (first + last).toUpperCase()
}

/**
 * Lower-case, dash-separated text for ids, file names or URL parts. Accents are removed.
 * @example slugify('Café Riverside #2') // 'cafe-riverside-2'
 */
export function slugify(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '') // accent marks left over after NFKD
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/**
 * Count plus the right word form. Pass `plural` when it isn't just `singular + 's'`.
 * @example pluralize(1, 'employee') // '1 employee'
 * @example pluralize(3, 'employee') // '3 employees'
 * @example pluralize(2, 'person', 'people') // '2 people'
 */
export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`
}

/**
 * Size of the text in UTF-8 bytes (not characters). Khmer and accented letters take 2-3 bytes each.
 * @example getUtf8ByteLength('abc') // 3
 * @example getUtf8ByteLength('é') // 2
 */
export function getUtf8ByteLength(text: string): number {
  return new TextEncoder().encode(text).length
}

/**
 * True when the text has at least one character that is not whitespace (the opposite of `isBlank`).
 * @example hasText(' a ') // true
 * @example hasText('   ') // false
 */
export function hasText(text: string | null | undefined): text is string {
  return !isBlank(text)
}

/**
 * Trimmed text, or `null` when it is blank. Use it before sending an optional field to the API.
 * @example blankToNull('  012 345 678 ') // '012 345 678'
 * @example blankToNull('   ') // null
 */
export function blankToNull(text: string | null | undefined): string | null {
  const trimmed = text?.trim() ?? ''
  return trimmed === '' ? null : trimmed
}

/**
 * Trimmed and lower-case, so " Dara@Example.com" and "dara@example.com" compare equal.
 * @example normalizeEmail(' Dara@Example.com ') // 'dara@example.com'
 */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

/**
 * Compares ignoring upper/lower case. Two missing values are equal only when both are the same (null/undefined).
 * @example equalsIgnoreCase('Latte', 'LATTE') // true
 */
export function equalsIgnoreCase(first: string | null | undefined, second: string | null | undefined): boolean {
  if (typeof first !== 'string' || typeof second !== 'string') return first === second
  return first.localeCompare(second, undefined, { sensitivity: 'accent' }) === 0
}

/**
 * True when `text` contains `search`, ignoring case. An empty search matches everything (handy for list filters).
 * @example containsIgnoreCase('Iced Latte', 'latte') // true
 */
export function containsIgnoreCase(text: string | null | undefined, search: string): boolean {
  if (typeof text !== 'string') return false
  return text.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())
}

/**
 * Removes every whitespace character.
 * @example removeWhitespace('012 345 678') // '012345678'
 */
export function removeWhitespace(text: string): string {
  return text.replace(/\s+/g, '')
}

/**
 * Splits on a separator, trims each part and drops empty ones.
 * @example splitAndTrim(' a, ,b ') // ['a', 'b']
 */
export function splitAndTrim(text: string | null | undefined, separator = ','): string[] {
  if (isBlank(text)) return []
  return (text ?? '').split(separator).map(part => part.trim()).filter(part => part !== '')
}

/**
 * Joins the parts that have text.
 * @example joinNonBlank(['Dara', null, ' ', 'Lim']) // 'Dara Lim'
 * @example joinNonBlank([branchName, city], ' · ') // 'Riverside · Phnom Penh'
 */
export function joinNonBlank(parts: readonly (string | null | undefined)[], separator = ' '): string {
  return parts.filter(hasText).map(part => part.trim()).join(separator)
}

/**
 * True when the text is only the digits 0-9.
 * @example isDigitsOnly('0123') // true
 * @example isDigitsOnly('12a') // false
 */
export function isDigitsOnly(text: string): boolean {
  return /^\d+$/.test(text)
}

/**
 * Hides all but the last `visibleCount` characters.
 * @example maskText('012345678', 3) // '******678'
 */
export function maskText(text: string, visibleCount = 3): string {
  const maskedCount = Math.max(0, text.length - visibleCount)
  return '*'.repeat(maskedCount) + text.slice(maskedCount)
}

/**
 * Makes text safe to put inside a `RegExp`, so a search for "1.5 (large)" matches literally.
 * @example new RegExp(escapeRegExp('1.5 (large)'))
 */
export function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** One piece of text from `splitHighlight`; `isMatch` pieces are shown bold. */
export interface HighlightPart {
  text: string
  isMatch: boolean
}

/**
 * Splits text into matching and non-matching pieces, to highlight a search in a list without `v-html`.
 * @example splitHighlight('Dara Lim', 'ra') // [{ text: 'Da', isMatch: false }, { text: 'ra', isMatch: true }, { text: ' Lim', isMatch: false }]
 */
export function splitHighlight(text: string, search: string): HighlightPart[] {
  const query = search.trim()
  if (query === '') return [{ text, isMatch: false }]
  const matcher = new RegExp(`(${escapeRegExp(query)})`, 'gi')
  return text
    .split(matcher)
    .filter(part => part !== '')
    .map(part => ({ text: part, isMatch: part.toLocaleLowerCase() === query.toLocaleLowerCase() }))
}

/**
 * Splits text into the characters a reader sees, keeping Khmer vowels and signs with their letter
 * (so typing it out one piece at a time never shows a broken letter).
 * @example splitIntoCharacters('ចូល') // ['ចូ', 'ល']
 */
export function splitIntoCharacters(text: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    return Array.from(segmenter.segment(text), part => part.segment)
  }
  // Old browsers: split by code point. Khmer marks may then appear one step early, but nothing breaks.
  return Array.from(text)
}
