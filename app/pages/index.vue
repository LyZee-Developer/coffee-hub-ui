<!--
  /: Home. A warm greeting with a live clock and encouraging messages that type themselves out (owner's choice 2026-12-13),
  then one card per page the person can open, the same pages as the sidebar (utils/NavigationUtils.ts).
  Who is signed in, the shop and sign out are in the header (AppHeader).
-->
<template>
  <main class="mx-auto flex w-full max-w-[1080px] flex-col gap-8 py-2 sm:py-6">
    <!-- Greeting (left) and clock (right; on phones on top) -->
    <section class="grid grid-cols-1 gap-5 rounded-xl bg-default p-6 ring ring-default sm:grid-cols-[1fr_auto] sm:items-center sm:gap-8 sm:p-8">
      <div class="min-w-0">
        <h1 class="text-2xl font-medium text-highlighted sm:text-3xl">
          {{ greeting }}
        </h1>
        <p
          v-if="auth.currentShop"
          class="mt-1 flex items-center gap-1.5 text-sm text-toned"
        >
          <UIcon
            name="i-lucide-store"
            class="size-4"
          />
          {{ t('home.workingAt', { shop: auth.currentShop.name }) }}
        </p>

        <AppTypingText
          :texts="encouragements"
          class="mt-6 min-h-14 max-w-[42rem] text-lg text-default sm:min-h-8 sm:text-xl"
        />
      </div>

      <!-- Not a live region: announcing every second would drown out everything else for screen readers -->
      <div class="order-first border-b border-default pb-4 sm:order-none sm:border-s sm:border-b-0 sm:ps-8 sm:pb-0 sm:text-end">
        <time
          :datetime="now.toISOString()"
          class="flex items-baseline gap-1 tabular-nums sm:justify-end"
        >
          <span class="text-4xl font-medium text-highlighted">{{ clock.time }}</span>
          <span class="text-lg text-muted">:{{ clock.seconds }}</span>
          <span class="ms-1 text-sm font-medium text-primary">{{ t(`home.${clock.period}`) }}</span>
        </time>
        <p class="mt-1 text-sm text-muted">
          {{ todayText }}
        </p>
      </div>
    </section>

    <!-- Pages, as in the sidebar -->
    <section aria-labelledby="home-quick-access">
      <h2
        id="home-quick-access"
        class="text-sm font-medium text-muted"
      >
        {{ t('home.quickAccess') }}
      </h2>

      <ul class="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <li
          v-for="(card, index) in cards"
          :key="card.to"
          class="motion-safe:animate-fade-in-up"
          :class="CARD_DELAY_CLASSES[index]"
        >
          <AppLinkCard
            :to="card.to"
            :icon="card.icon"
            :label="card.label"
            :description="card.description"
          />
        </li>
      </ul>
    </section>
  </main>
</template>

<script setup lang="ts">
// Imports
import { useAuthStore } from '~/store/auth'

// Constants
const { t, tm, rt } = useI18n()

useHead({ title: () => t('pageTitle', { page: t('nav.home') }) })

const auth = useAuthStore()

/** Cards appear one after another (fade up); written out so Tailwind keeps the classes. */
const CARD_DELAY_CLASSES = ['', 'motion-safe:[animation-delay:60ms]', 'motion-safe:[animation-delay:120ms]',
  'motion-safe:[animation-delay:180ms]', 'motion-safe:[animation-delay:240ms]']

/** How often the clock refreshes. */
const CLOCK_TICK_MS = 1000

let clockTimer: ReturnType<typeof setInterval> | undefined

// Hooks
onMounted(() => {
  clockTimer = setInterval(() => {
    now.value = new Date()
  }, CLOCK_TICK_MS)
})

onBeforeUnmount(() => clearInterval(clockTimer))

// Refs
/** The current time; drives the clock, the date and the greeting, so all stay right past midnight or noon. */
const now = ref(new Date())

// Computed
const greeting = computed(() => {
  const name = auth.session?.employee.fullName ?? ''
  return t(`home.greeting.${getPartOfDay(now.value)}`, { name })
})

/** 12-hour clock parts; AM/PM is translated in the template. */
const clock = computed(() => getClock12Parts(now.value))

/** "Sunday, 13 December". Day and month names come from app.json: not every browser has Khmer dates built in. */
const todayText = computed(() => {
  return t('home.today', {
    weekday: translatedList('home.weekdays')[now.value.getDay()],
    day: now.value.getDate(),
    month: translatedList('home.months')[now.value.getMonth()]
  })
})

/** The encouraging messages, in the current language (a list in app.json, so adding one needs no code). */
const encouragements = computed(() => translatedList('home.encouragements'))

const cards = computed(() => featureLinks(auth.session?.employee.role).map(link => ({
  to: link.to,
  icon: link.icon,
  label: t(link.labelKey),
  description: t(link.descriptionKey)
})))

// Functions
/** A list of texts from the message files (e.g. 'home.months') in the current language. */
function translatedList(key: string): string[] {
  return (tm(key) as unknown[]).map(message => rt(message as Parameters<typeof rt>[0]))
}
</script>
