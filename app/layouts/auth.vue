<!--
  Minimal layout for signed-out pages: grey canvas, text wordmark, one white panel.
  No sidebar. Spec: docs/features/01-authentication/ui-spec.md section 3.2.
  Mobile: top-aligned so the on-screen keyboard does not hide the form.
  From sm up: centred, with extra bottom padding for a slight upward optical offset.
-->
<template>
  <div class="flex min-h-dvh justify-center bg-canvas px-4 py-10 sm:items-center sm:pt-4 sm:pb-12">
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
</template>
