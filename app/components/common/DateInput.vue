<!--
  A date: type it as day/month/year, or pick it from the calendar. In the calendar, a click on the month name shows
  the months and one more click the years, so a date of birth is quick to reach.
  The value is 'YYYY-MM-DD' like the API's dates, or '' when there is none. The parent form checks it.
-->
<template>
  <div class="relative">
    <!-- The key draws the field again, which empties half-typed parts (see onBlur). -->
    <UInputDate
      :key="fieldKey"
      :range="false"
      :model-value="typedDate"
      :min-value="toCalendarDate(min)"
      :max-value="toCalendarDate(max)"
      :locale="DAY_FIRST_LOCALE"
      :aria-label="label"
      class="w-full pe-10 tabular-nums"
      @update:model-value="onType"
      @blur="onBlur"
    />

    <UPopover
      v-model:open="calendarOpen"
      :content="{ align: 'end' }"
    >
      <UButton
        type="button"
        color="neutral"
        variant="link"
        icon="i-lucide-calendar"
        :aria-label="t('dateInput.open', { label })"
        class="absolute inset-y-0 end-0"
      />

      <template #content>
        <UCalendar
          :model-value="toCalendarDate(modelValue)"
          :placeholder="calendarStart"
          :min-value="toCalendarDate(min)"
          :max-value="toCalendarDate(max)"
          :locale="DAY_FIRST_LOCALE"
          :week-starts-on="MONDAY"
          weekday-format="short"
          :year-controls="false"
          class="w-70 p-3"
          @update:model-value="onPick"
        >
          <template #heading="{ value, view, date, setView }">
            <UButton
              type="button"
              color="neutral"
              variant="ghost"
              block
              :label="view === 'day' ? `${t(`dateInput.months.${date.month}`)} ${date.year}` : value"
              @click="setView(NEXT_VIEW[view])"
            />
          </template>
          <template #week-day="{ day }">
            {{ t(`dateInput.weekdays.${day}`) }}
          </template>
          <template #month-cell="{ month }">
            {{ t(`dateInput.months.${month.month}`) }}
          </template>
        </UCalendar>
        <div class="flex items-center justify-between border-t border-default p-2">
          <UButton
            type="button"
            color="neutral"
            variant="ghost"
            size="sm"
            :label="t('dateInput.clear')"
            :disabled="modelValue === ''"
            @click="choose('')"
          />
          <UButton
            type="button"
            color="primary"
            variant="soft"
            size="sm"
            :label="t('dateInput.today')"
            :disabled="!isTodayAllowed"
            @click="choose(today)"
          />
        </div>
      </template>
    </UPopover>
  </div>
</template>

<script setup lang="ts">
// Imports
import { parseDate } from '@internationalized/date'
import type { CalendarDate, DateValue } from '@internationalized/date'

// Constants
const props = defineProps<{
  /** 'YYYY-MM-DD', or '' for no date. */
  modelValue: string
  /** Name of the field, for screen readers. */
  label: string
  /** Earliest and latest date to pick, 'YYYY-MM-DD'. */
  min?: string
  max?: string
  /** Where the calendar opens while there is no date yet. Left out = this month. */
  openAt?: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const { t } = useI18n()
const { emitFormBlur } = useFormField()

/**
 * Writes day/month/year. Used for Khmer too: many browsers have no Khmer dates and would show the month first.
 * That is also why the names of months and days come from our own translations.
 */
const DAY_FIRST_LOCALE = 'en-GB'
/** A click on the heading goes from the days to the months, to the years, and back. */
const NEXT_VIEW = { day: 'month', month: 'year', year: 'day' } as const
const MONDAY = 1
/** While someone types 1995 the year is first 1, 19 and 199. A year before this one is not finished yet. */
const FIRST_YEAR = 1900

// Refs
const calendarOpen = ref(false)
const fieldKey = ref(0)
/** What the typing field holds; it can have an unfinished year, which the parent never gets. */
const typedDate = shallowRef<DateValue | null>(toCalendarDate(props.modelValue) ?? null)

// Computed
const today = computed(() => toIsoDate(new Date()))

// 'YYYY-MM-DD' text sorts the same way as the dates it holds.
const isTodayAllowed = computed(() => (!props.min || today.value >= props.min) && (!props.max || today.value <= props.max))

/** The month the calendar opens on. A computed, because a new object each time would jump back while browsing. */
const calendarStart = computed(() => toCalendarDate(props.modelValue || props.openAt))

// Watchers
watch(() => props.modelValue, (value) => {
  if (value === toIsoText(typedDate.value)) return
  typedDate.value = toCalendarDate(value) ?? null
})

// Functions
function onType(value: DateValue | null | undefined) {
  typedDate.value = value ?? null
  emit('update:modelValue', toIsoText(typedDate.value))
}

/** A half-typed date is not saved, so it must not stay on screen as if it were. */
function onBlur() {
  if (props.modelValue !== '') return
  typedDate.value = null
  fieldKey.value++
}

/** UCalendar can also pick several dates or a range; here it is always one. */
function onPick(value: unknown) {
  if (value) choose(String(value))
}

function choose(isoDate: string) {
  emit('update:modelValue', isoDate)
  calendarOpen.value = false
  // Lets the form check the field again, as it does after typing.
  void nextTick(emitFormBlur)
}

function toCalendarDate(isoDate: string | undefined): CalendarDate | undefined {
  return isoDate ? parseDate(isoDate) : undefined
}

function toIsoText(value: DateValue | null): string {
  return value && value.year >= FIRST_YEAR ? value.toString() : ''
}
</script>
