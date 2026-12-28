<!-- One card of the business settings form: a title, a short explanation and the fields (slot). -->
<template>
  <section class="rounded-xl bg-default p-5 ring ring-default sm:p-6">
    <div class="mb-5 flex items-start gap-3">
      <span class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <UIcon
          :name="icon"
          class="size-5"
          aria-hidden="true"
        />
      </span>
      <div class="min-w-0">
        <h2 class="font-medium text-highlighted">
          {{ title }}
        </h2>
        <p class="text-sm text-muted">
          {{ text }}
        </p>
      </div>
    </div>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <slot />
    </div>
  </section>
</template>

<script setup lang="ts">
// Constants
defineProps<{
  icon: string
  /** Already translated. */
  title: string
  /** Already translated. */
  text: string
}>()
</script>
