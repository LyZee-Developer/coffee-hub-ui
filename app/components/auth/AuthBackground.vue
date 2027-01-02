<!--
  The moving gradient behind the sign-in screens (owner's request 2026-12-31): soft colour spots that drift slowly.
  Decoration only. People who ask their device for less motion see the same colours standing still.
-->
<template>
  <div
    aria-hidden="true"
    class="pointer-events-none absolute inset-0 overflow-hidden bg-linear-to-br from-primary-100 via-canvas to-info-100 dark:from-primary-950 dark:via-canvas dark:to-info-950"
  >
    <div
      v-for="spot in SPOTS"
      :key="spot"
      :class="['absolute size-[90vmax] rounded-full bg-radial to-transparent to-70% motion-safe:animate-drift', spot]"
    />
  </div>
</template>

<script setup lang="ts">
// Constants
/** Colour, place and timing of each spot. Different timings keep the pattern from visibly repeating. */
const SPOTS = [
  '-top-1/2 -left-1/4 from-primary-400/60 dark:from-primary-700/50',
  '-right-1/4 -bottom-1/2 from-info-300/70 motion-safe:[animation-direction:alternate-reverse] motion-safe:[animation-duration:24s] dark:from-info-700/50',
  'top-1/4 left-1/3 from-primary-200/80 motion-safe:[animation-duration:30s] dark:from-primary-900/60'
]
</script>
