<!--
  Layout of the sign-in screens. The page itself never scrolls; only when the content is taller than the screen
  (a small phone, or many branches to choose from) does the content scroll, over the still background.
-->
<template>
  <div class="relative isolate h-dvh bg-canvas">
    <AuthBackground class="-z-10" />

    <div class="h-full overflow-y-auto">
      <div class="flex min-h-full justify-center px-4 py-10 sm:items-center sm:pt-4 sm:pb-12">
        <div class="w-full max-w-100">
          <header class="mb-6 flex items-center justify-between gap-4">
            <!-- Text wordmark until a logo exists (design-system Q4). Not a link: there is no destination yet. -->
            <p class="text-lg font-medium text-highlighted">
              Coffee Hub
            </p>
            <!-- Language can be chosen before signing in (owner's choice 2026-12-13: Khmer + English). -->
            <AppLanguageSwitch />
          </header>

          <main class="rounded-xl bg-default p-6 sm:p-8 sm:light:shadow-floating dark:border dark:border-default">
            <slot />
          </main>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Constants
// Something outside our layout can stick out below the page (the Nuxt developer tools do), which would add a scrollbar.
// Nuxt takes this class away again when another layout is shown.
useHead({ htmlAttrs: { class: 'overflow-hidden' } })
</script>
