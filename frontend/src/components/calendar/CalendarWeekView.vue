<template>
  <div class="flex-1 flex flex-col overflow-hidden">
    <!-- Week header -->
    <div class="flex border-b border-gray-200 flex-shrink-0 bg-white">
      <div class="w-14 flex-shrink-0" />
      <div
        v-for="day in weekDays"
        :key="day.toISOString()"
        class="flex-1 text-center py-2 border-l border-gray-100"
      >
        <div class="text-xs select-none" :class="dayHeaderClass(day)">{{ dayLabel(day) }}</div>
        <div
          class="w-7 h-7 mx-auto mt-0.5 flex items-center justify-center rounded-full text-sm font-medium select-none"
          :class="isToday(day) ? 'bg-indigo-600 text-white' : dayNumClass(day)"
        >{{ format(day, 'd') }}</div>
        <div v-if="getHoliday(day)" class="text-xs text-red-400 truncate px-1 leading-tight">{{ getHoliday(day) }}</div>
      </div>
    </div>

    <!-- All-day row -->
    <div class="flex border-b border-gray-200 flex-shrink-0 bg-white">
      <div class="w-14 flex-shrink-0 text-xs text-gray-400 flex items-center justify-end pr-2">&#32066;&#26085;</div>
      <div
        v-for="day in weekDays"
        :key="'ad-' + day.toISOString()"
        class="flex-1 border-l border-gray-100 p-0.5 min-h-8 space-y-0.5"
        @dragover.prevent
        @drop="onDropAllDay(day, $event)"
      >
        <EventChip
          v-for="event in allDayEventsOnDay(day)"
          :key="event.id"
          :event="event"
          draggable="true"
          @dragstart="onDragStart(event, $event)"
          @click.stop="ui.openEdit(event)"
        />
      </div>
    </div>

    <!-- Time grid -->
    <div ref="scrollEl" class="flex-1 overflow-y-auto">
      <div class="flex" style="height: 1440px; position: relative;">
        <!-- Hour labels -->
        <div class="w-14 flex-shrink-0 relative select-none pointer-events-none">
          <div
            v-for="h in 24"
            :key="h"
            class="absolute right-2 text-xs text-gray-400 leading-none"
            :style="{ top: `${(h - 1) * 60 + 2}px` }"
          >{{ String(h - 1).padStart(2, '0') }}:00</div>
        </div>

        <!-- Day columns -->
        <div
          v-for="day in weekDays"
          :key="'col-' + day.toISOString()"
          class="flex-1 border-l border-gray-100 relative"
          @click="onColumnClick(day, $event)"
          @dragover.prevent
          @drop="onDropTimed(day, $event)"
        >
          <!-- Hour grid lines -->
          <div v-for="h in 24" :key="h" class="absolute w-full border-t border-gray-100 pointer-events-none" :style="{ top: `${(h - 1) * 60}px` }" />
          <div v-for="h in 24" :key="'h-' + h" class="absolute w-full border-t border-gray-50 pointer-events-none" :style="{ top: `${(h - 1) * 60 + 30}px` }" />

          <!-- Current time indicator -->
          <div
            v-if="isToday(day)"
            class="absolute left-0 right-0 z-10 pointer-events-none"
            :style="{ top: `${nowMinute}px` }"
          >
            <div class="relative">
              <div class="absolute -left-1 -top-1 w-2 h-2 rounded-full bg-red-500" />
              <div class="border-t border-red-400 ml-1" />
            </div>
          </div>

          <!-- Timed events -->
          <div
            v-for="event in timedEventsOnDay(day)"
            :key="event.id"
            class="absolute left-0.5 right-0.5 rounded-md px-1.5 py-0.5 overflow-hidden cursor-pointer hover:brightness-95 transition-all select-none z-20"
            :style="eventStyle(event)"
            draggable="true"
            @dragstart="onDragStart(event, $event)"
            @click.stop="ui.openEdit(event)"
          >
            <div class="text-xs font-medium truncate">{{ event.title }}</div>
            <div v-if="eventHeight(event) > 40" class="text-xs opacity-70">{{ formatTime(event.start_at) }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import {
  format, isSameDay, isToday, parseISO,
  startOfWeek, endOfWeek, eachDayOfInterval,
  addMinutes, differenceInMinutes, getDay
} from 'date-fns'
import EventChip from '@/components/event/EventChip.vue'
import { useEventsStore } from '@/stores/events'
import { useUIStore } from '@/stores/ui'
import { useHolidays } from '@/composables/useHolidays'
import { formatTime } from '@/utils/date'
import type { Event } from '@/types'

const eventsStore = useEventsStore()
const ui = useUIStore()
const { getHolidayMap } = useHolidays()
const scrollEl = ref<HTMLElement | null>(null)

const weekDays = computed(() => {
  const start = startOfWeek(eventsStore.currentDate, { weekStartsOn: 0 })
  const end = endOfWeek(eventsStore.currentDate, { weekStartsOn: 0 })
  return eachDayOfInterval({ start, end })
})

const holidayMap = computed(() => getHolidayMap(eventsStore.currentDate.getFullYear()))
function getHoliday(day: Date): string | undefined {
  return holidayMap.value.get(format(day, 'yyyy-MM-dd'))
}

const DOW_NAMES = ['\u65E5', '\u6708', '\u706B', '\u6C34', '\u6728', '\u91D1', '\u571F']
function dayLabel(day: Date) { return DOW_NAMES[getDay(day)] }

function dayHeaderClass(day: Date) {
  const dow = getDay(day)
  if (getHoliday(day) || dow === 0) return 'text-red-400'
  if (dow === 6) return 'text-blue-400'
  return 'text-gray-400'
}

function dayNumClass(day: Date) {
  const dow = getDay(day)
  if (getHoliday(day) || dow === 0) return 'text-red-500'
  if (dow === 6) return 'text-blue-500'
  return 'text-gray-800'
}

// Current time
const nowMinute = ref(0)
function updateNow() {
  const n = new Date()
  nowMinute.value = n.getHours() * 60 + n.getMinutes()
}
let timer: ReturnType<typeof setInterval>
onMounted(() => {
  updateNow()
  timer = setInterval(updateNow, 60000)
  if (scrollEl.value) {
    scrollEl.value.scrollTop = Math.max(0, nowMinute.value - 120)
  }
})
onUnmounted(() => clearInterval(timer))

// Events
function allDayEventsOnDay(day: Date): Event[] {
  return eventsStore.filteredEvents.filter(e => e.all_day && isSameDay(parseISO(e.start_at), day))
}
function timedEventsOnDay(day: Date): Event[] {
  return eventsStore.filteredEvents.filter(e => !e.all_day && isSameDay(parseISO(e.start_at), day))
}

function eventHeight(event: Event): number {
  const start = parseISO(event.start_at)
  const end = parseISO(event.end_at)
  return Math.max(differenceInMinutes(end, start), 30) - 2
}

function eventStyle(event: Event) {
  const start = parseISO(event.start_at)
  const startMin = start.getHours() * 60 + start.getMinutes()
  const color = event.category?.color ?? '#6366f1'
  return {
    top: `${startMin}px`,
    height: `${eventHeight(event)}px`,
    backgroundColor: color + '22',
    color,
    borderLeft: `3px solid ${color}`,
  }
}

// Drag & Drop
const draggingEvent = ref<Event | null>(null)
const dragOffsetY = ref(0)

function onDragStart(event: Event, e: DragEvent) {
  draggingEvent.value = event
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', String(event.id))
  }
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
  dragOffsetY.value = e.clientY - rect.top
}

async function onDropTimed(day: Date, e: DragEvent) {
  e.preventDefault()
  if (!draggingEvent.value) return
  const event = draggingEvent.value
  draggingEvent.value = null

  const colEl = e.currentTarget as HTMLElement
  const rect = colEl.getBoundingClientRect()
  const scrollTop = scrollEl.value?.scrollTop ?? 0
  const y = e.clientY - rect.top + scrollTop - dragOffsetY.value
  const rawMin = Math.round(y / 15) * 15
  const startMin = Math.max(0, Math.min(rawMin, 1410))

  const originalStart = parseISO(event.start_at)
  const originalEnd = parseISO(event.end_at)
  const duration = differenceInMinutes(originalEnd, originalStart)

  const newStart = new Date(day)
  newStart.setHours(Math.floor(startMin / 60), startMin % 60, 0, 0)
  const newEnd = addMinutes(newStart, Math.max(duration, 30))

  await eventsStore.update(event.id, {
    start_at: newStart.toISOString(),
    end_at: newEnd.toISOString(),
    all_day: false,
  })
}

async function onDropAllDay(day: Date, e: DragEvent) {
  e.preventDefault()
  if (!draggingEvent.value) return
  const event = draggingEvent.value
  draggingEvent.value = null

  const newStart = new Date(day)
  newStart.setHours(0, 0, 0, 0)
  const newEnd = new Date(day)
  newEnd.setHours(23, 59, 0, 0)

  await eventsStore.update(event.id, {
    start_at: newStart.toISOString(),
    end_at: newEnd.toISOString(),
    all_day: true,
  })
}

function onColumnClick(day: Date, e: MouseEvent) {
  if ((e.target as HTMLElement).closest('[draggable]')) return
  const colEl = e.currentTarget as HTMLElement
  const rect = colEl.getBoundingClientRect()
  const scrollTop = scrollEl.value?.scrollTop ?? 0
  const y = e.clientY - rect.top + scrollTop
  const minutes = Math.round(y / 15) * 15
  const clickedDate = new Date(day)
  clickedDate.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0)
  ui.openCreate(clickedDate)
}
</script>