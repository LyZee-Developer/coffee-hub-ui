<!--
  Signed-in app shell: collapsible sidebar on the left, header bar on top, the page in the body.
  Light and dark mode come from the theme tokens (app/assets/css/main.css), so nothing here picks colours.
  Mobile (< lg): the sidebar becomes a slide-over opened from the header's menu button.
  The sidebar's open/collapsed state is remembered in localStorage (a UI preference, no personal data).
-->
<template>
  <UDashboardGroup
    unit="rem"
    storage="local"
    storage-key="coffee-hub:dashboard"
  >
    <AppSidebar />

    <UDashboardPanel :ui="{ body: 'bg-canvas' }">
      <template #header>
        <AppHeader />
      </template>

      <template #body>
        <slot />
      </template>
    </UDashboardPanel>
  </UDashboardGroup>
</template>

<script setup lang="ts">
// Constants
// The shell is fixed to the screen and the page body scrolls inside it, so the window itself never
// needs to scroll. Without this, anything Nuxt adds after the app (e.g. the DevTools onboarding element
// in dev) shows an empty window scrollbar. Removed again when a page with another layout opens.
useHead({ htmlAttrs: { class: 'overflow-hidden' } })
</script>
