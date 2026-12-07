<template>
  <div class="flex-1 flex flex-col overflow-hidden">
    <div class="grid grid-cols-7 border-b border-gray-200 flex-shrink-0">
      <div
        v-for="(name, idx) in dayNames"
        :key="name"
        class="py-2 text-center text-xs font-medium select-none"
        :class="idx === 0 ? 'text-red-400' : idx === 6 ? 'text-blue-400' : 'text-gray-500'"
      >{{ name }}</div>
    </div>

    <div class="flex-1 grid grid-cols-7 overflow-hidden" style="grid-template-rows: repeat(6, 1fr);">
      <div
        v-for="day in calendarDays"
        :key="day.toISOString()"
        class="border-b border-r border-gray-100 p-1 overflow-hidden cursor-pointer transition-colors"
        :class="{
          'bg-gray-50/60': !isSameMonth(day, currentDate),
          'bg-indigo-50/40': isDragOver === day.toISOString(),
        }"
        @click="ui.openCreate(day)"
        @dragover.prevent="isDragOver = day.toISOString()"
        @dragleave="isDragOver = null"
        @drop.stop="onDrop(day, $event)"
      >
        <div
          class="w-6 h-6 flex items-center justify-center text-xs mb-0.5 rounded-full select-none font-medium"
          :class="dateNumClass(day)"
          :title="getHoliday(day)"
        >{{ format(day, 'd') }}</div>

        <div v-if="getHoliday(day) && isSameMonth(day, currentDate)" class="text-xs text-red-400 truncate leading-tight mb-0.5 px-0.5">
          {{ getHoliday(day) }}
        </div>

        <div class="space-y-0.5">
          <EventChip
            v-for="event in visibleEventsOnDay(day)"
            :key="event.id"
            :event="event"
            draggable="true"
            @dragstart="onDragStart(event, $event)"
            @click.stop="ui.openEdit(event)"
          />
          <div
            v-if="eventsOnDay(day).length > 3"
            class="text-xs text-gray-400 px-1 cursor-pointer hover:text-indigo-500"
            @click.stop
          >+{{ eventsOnDay(day).length - 3 }}&#20214;</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  eachDayOfInterval, endOfMonth, endOfWeek, format,
  isSameDay, isSameMonth, isToday, parseISO,
  startOfMonth, startOfWeek, addMinutes, differenceInMinutes, getDay
} from 'date-fns'
import EventChip from '@/components/event/EventChip.vue'
import { useEventsStore } from '@/stores/events'
import { useUIStore } from '@/stores/ui'
import { useHolidays } from '@/composables/useHolidays'
import type { Event } from '@/types'

const eventsStore = useEventsStore()
const ui = useUIStore()
const { getHolidayMap } = useHolidays()

const currentDate = computed(() => eventsStore.currentDate)
const dayNames = ['\u65E5', '\u6708', '\u706B', '\u6C34', '\u6728', '\u91D1', '\u571F']

const holidayMap = computed(() => getHolidayMap(currentDate.value.getFullYear()))
function getHoliday(day: Date): string | undefined {
  return holidayMap.value.get(format(day, 'yyyy-MM-dd'))
}

const calendarDays = computed(() => {
  const start = startOfWeek(startOfMonth(currentDate.value), { weekStartsOn: 0 })
  const end = endOfWeek(endOfMonth(currentDate.value), { weekStartsOn: 0 })
  return eachDayOfInterval({ start, end })
})

function dateNumClass(day: Date) {
  if (isToday(day)) return 'bg-indigo-600 text-white'
  if (!isSameMonth(day, currentDate.value)) return 'text-gray-300'
  const holiday = getHoliday(day)
  const dow = getDay(day)
  if (holiday || dow === 0) return 'text-red-500'
  if (dow === 6) return 'text-blue-500'
  return 'text-gray-700'
}

function eventsOnDay(day: Date): Event[] {
  return eventsStore.filteredEvents.filter(event =>
    isSameDay(parseISO(event.start_at), day),
  )
}

function visibleEventsOnDay(day: Date): Event[] {
  return eventsOnDay(day).slice(0, 3)
}

// Drag & Drop
const draggingEvent = ref<Event | null>(null)
const isDragOver = ref<string | null>(null)

function onDragStart(event: Event, e: DragEvent) {
  draggingEvent.value = event
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', String(event.id))
  }
}

async function onDrop(day: Date, e: DragEvent) {
  e.preventDefault()
  isDragOver.value = null
  if (!draggingEvent.value) return
  const event = draggingEvent.value
  draggingEvent.value = null

  const originalStart = parseISO(event.start_at)
  const originalEnd = parseISO(event.end_at)
  if (isSameDay(originalStart, day)) return

  const duration = differenceInMinutes(originalEnd, originalStart)
  const newStart = new Date(day)
  newStart.setHours(originalStart.getHours(), originalStart.getMinutes(), 0, 0)
  const newEnd = addMinutes(newStart, duration)

  await eventsStore.update(event.id, {
    start_at: newStart.toISOString(),
    end_at: newEnd.toISOString(),
  })
}
</script>