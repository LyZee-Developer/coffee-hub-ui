/**
 * The app's language (Khmer or English) and the one way to change it.
 * The choice is saved on this device (localStorage, a UI preference, no personal data) and
 * restored at start-up by plugins/locale.client.ts. Khmer is used until someone picks a language.
 */

/** Storage key, under the app's `coffee-hub:` prefix (StorageUtils). */
export const LOCALE_STORAGE_KEY = 'locale'

export type AppLocale = 'km' | 'en'

export const APP_LOCALES: readonly AppLocale[] = ['km', 'en']

/** True for a code this app has texts for. Guards against an old or hand-edited stored value. */
export function isAppLocale(code: unknown): code is AppLocale {
  return typeof code === 'string' && (APP_LOCALES as readonly string[]).includes(code)
}

export function useAppLocale() {
  const { locale, locales, setLocale } = useI18n()

  /** Switches every text on screen to `code` and remembers it for the next visit. */
  async function changeLocale(code: AppLocale) {
    await setLocale(code)
    writeStorage(LOCALE_STORAGE_KEY, code)
  }

  return { locale, locales, changeLocale }
}
