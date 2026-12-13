<!--
  Shows a list of sentences one after another: types each one out, holds it, erases it, then the next.
  Khmer-safe: types whole visible characters, so a vowel never appears without its letter.
  Reduced motion (system setting): no typing, the full sentence simply changes every few seconds.
  Screen readers get the whole current sentence once (the typing itself is hidden from them).
-->
<template>
  <p>
    <span class="sr-only">{{ currentText }}</span>
    <span aria-hidden="true">
      {{ visibleText }}<span class="ms-0.5 inline-block h-[1.1em] w-0.5 translate-y-[0.15em] rounded-full bg-primary motion-safe:animate-pulse" />
    </span>
  </p>
</template>

<script setup lang="ts">
// Constants
const props = withDefaults(defineProps<{
  /** Sentences to show, already translated. */
  texts: string[]
  /** Milliseconds per character while typing. */
  typeDelay?: number
  /** Milliseconds per character while erasing (faster than typing reads better). */
  eraseDelay?: number
  /** Milliseconds a finished sentence stays before it is erased. */
  holdDelay?: number
}>(), {
  typeDelay: 60,
  eraseDelay: 25,
  holdDelay: 2500
})

/** Short pause on the empty line before the next sentence starts. */
const NEXT_TEXT_DELAY = 400
/** With reduced motion, how long each full sentence stays. */
const READ_TIME_WITHOUT_MOTION = 5000

let timer: ReturnType<typeof setTimeout> | undefined
let reduceMotion = false

// Hooks
onMounted(() => {
  reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  schedule(0)
})

onBeforeUnmount(stop)

// Refs
const textIndex = ref(0)
const visibleCount = ref(0)
const isErasing = ref(false)

// Computed
const currentText = computed(() => props.texts[textIndex.value] ?? '')
const currentCharacters = computed(() => splitIntoCharacters(currentText.value))
const visibleText = computed(() => currentCharacters.value.slice(0, visibleCount.value).join(''))

// Watchers
// New sentences (e.g. the language changed): start again from the first one.
watch(() => props.texts, () => {
  stop()
  textIndex.value = 0
  visibleCount.value = 0
  isErasing.value = false
  schedule(0)
})

// Functions
function schedule(delay: number) {
  timer = setTimeout(nextStep, delay)
}

function stop() {
  clearTimeout(timer)
}

/** One step of the loop: type a character, hold, erase a character, or move to the next sentence. */
function nextStep() {
  if (props.texts.length === 0) return
  if (reduceMotion) {
    showNextWholeText()
    return
  }

  const total = currentCharacters.value.length
  if (!isErasing.value && visibleCount.value < total) {
    visibleCount.value++
    schedule(props.typeDelay)
  } else if (!isErasing.value) {
    isErasing.value = true
    schedule(props.holdDelay)
  } else if (visibleCount.value > 0) {
    visibleCount.value--
    schedule(props.eraseDelay)
  } else {
    isErasing.value = false
    textIndex.value = nextIndex()
    schedule(NEXT_TEXT_DELAY)
  }
}

function showNextWholeText() {
  // The first call shows sentence 0; later calls move on.
  if (visibleCount.value > 0) textIndex.value = nextIndex()
  visibleCount.value = currentCharacters.value.length
  schedule(READ_TIME_WITHOUT_MOTION)
}

function nextIndex(): number {
  return (textIndex.value + 1) % props.texts.length
}
</script>
