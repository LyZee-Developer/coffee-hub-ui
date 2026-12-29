
export const LOCALE_STORAGE_KEY = 'locale'

export type AppLocale = 'km' | 'en'

export const APP_LOCALES: readonly AppLocale[] = ['km', 'en']

export function isAppLocale(code: unknown): code is AppLocale {
  return typeof code === 'string' && (APP_LOCALES as readonly string[]).includes(code)
}

export function useAppLocale() {
  const { locale, locales, setLocale } = useI18n()

  async function changeLocale(code: AppLocale) {
    await setLocale(code)
    writeStorage(LOCALE_STORAGE_KEY, code)
  }

  return { locale, locales, changeLocale }
}
