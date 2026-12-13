<template>
  <NuxtLink
    :to="to"
    class="group flex h-full items-start gap-4 rounded-xl bg-default p-5 ring ring-default transition hover:-translate-y-0.5 hover:ring-primary/40 focus-visible:outline-2 focus-visible:outline-primary motion-reduce:transition-none motion-reduce:hover:translate-y-0"
  >
    <span class="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
      <UIcon
        :name="icon"
        class="size-5"
      />
    </span>
    <span class="min-w-0 flex-1">
      <span class="block font-medium text-highlighted">{{ label }}</span>
      <span class="mt-1 block text-sm text-muted">{{ description }}</span>
    </span>
    <UIcon
      name="i-lucide-arrow-right"
      class="mt-0.5 size-4 shrink-0 text-dimmed transition group-hover:translate-x-0.5 group-hover:text-primary motion-reduce:transition-none"
      aria-hidden="true"
    />
  </NuxtLink>
</template>

<script setup lang="ts">
// Constants
/** A card that opens a page: icon, name, one-line description. Used on Home and Settings. */
defineProps<{
  to: string
  icon: string
  /** Already translated. */
  label: string
  /** Already translated. */
  description: string
}>()
</script>
