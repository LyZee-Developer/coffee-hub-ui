<!--
  A text input for numbers that are read in groups, such as a phone: only digits get in, and the spaces come by
  themselves while typing. `format` decides the groups and the most digits (utils/NumberFormatUtils).
-->
<template>
  <UInput
    ref="field"
    :model-value="modelValue"
    type="tel"
    autocomplete="off"
    class="tabular-nums"
    @update:model-value="onInput"
  />
</template>

<script setup lang="ts">
// Constants
const props = defineProps<{
  modelValue: string
  format: (text: string) => string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const field = useTemplateRef('field')

// Functions
function onInput(typed: string) {
  const formatted = props.format(typed)
  const input = field.value?.inputRef
  if (input) {
    const digitsBeforeCaret = onlyDigits(typed.slice(0, input.selectionStart ?? typed.length)).length
    // Written here too: when a letter is typed the value doesn't change, so Vue would leave the letter on screen.
    input.value = formatted
    const caret = caretAfterDigits(formatted, digitsBeforeCaret)
    input.setSelectionRange(caret, caret)
  }
  emit('update:modelValue', formatted)
}
</script>
