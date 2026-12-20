/**
 * Picks the Khmer or the English name of something that has both (employee, role, branch, business).
 * The API sends the Khmer name always and the English name only sometimes (`nameEn` may be null).
 */

/**
 * The name to show for the current language. English falls back to the Khmer name when there is no English one.
 * @example pickLocalizedName('សុខា', 'Sokha', 'en') // 'Sokha'
 * @example pickLocalizedName('សុខា', null, 'en') // 'សុខា'
 */
export function pickLocalizedName(name: string, nameEn: string | null | undefined, locale: string): string {
  if (locale === 'en' && nameEn && nameEn.trim()) return nameEn
  return name
}
