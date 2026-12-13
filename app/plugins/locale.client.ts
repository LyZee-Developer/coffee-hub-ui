// Restores the language saved by useAppLocale().changeLocale before the first page renders.
// Nothing saved yet -> the i18n default (Khmer, nuxt.config.ts).
export default defineNuxtPlugin(async (nuxtApp) => {
  const saved = readStorage<unknown>(LOCALE_STORAGE_KEY, null)
  if (isAppLocale(saved)) {
    await nuxtApp.$i18n.setLocale(saved)
  }
})
