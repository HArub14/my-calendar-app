<template>
  <header class="flex items-center gap-3 px-4 py-3 border-b border-gray-200 bg-white flex-shrink-0">
    <div class="flex rounded-lg border border-gray-200 overflow-hidden text-xs flex-shrink-0">
      <button
        @click="ui.viewMode = 'month'"
        class="px-3 py-1.5 transition-colors"
        :class="ui.viewMode === 'month' ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:bg-gray-50'"
      >&#26376;</button>
      <button
        @click="ui.viewMode = 'week'"
        class="px-3 py-1.5 border-l border-gray-200 transition-colors"
        :class="ui.viewMode === 'week' ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:bg-gray-50'"
      >&#36913;</button>
    </div>

    <div class="flex items-center gap-1">
      <button @click="prev" class="p-1.5 hover:bg-gray-100 rounded-lg text-gray-600 transition-colors text-lg leading-none">&#8249;</button>
      <span class="text-sm font-semibold text-gray-900 min-w-[9rem] text-center">{{ label }}</span>
      <button @click="next" class="p-1.5 hover:bg-gray-100 rounded-lg text-gray-600 transition-colors text-lg leading-none">&#8250;</button>
    </div>

    <button
      @click="goToday"
      class="px-3 py-1 text-sm border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
    >&#20170;&#26085;</button>

    <div class="flex-1" />

    <div class="relative">
      <span class="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">&#128269;</span>
      <input
        :value="events.searchQuery"
        @input="events.setSearch(($event.target as HTMLInputElement).value)"
        placeholder="&#12452;&#12505;&#12531;&#12488;&#12434;&#26908;&#32034;"
        class="pl-8 pr-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 w-44"
      />
    </div>

    <button
      @click="ui.openCreate()"
      class="flex items-center gap-1 px-3 py-1.5 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors"
    >+ &#26032;&#35215;&#20316;&#25104;</button>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { format, startOfWeek, endOfWeek } from 'date-fns'
import { useEventsStore } from '@/stores/events'
import { useUIStore } from '@/stores/ui'

const events = useEventsStore()
const ui = useUIStore()

const label = computed(() => {
  if (ui.viewMode === 'week') {
    const start = startOfWeek(events.currentDate, { weekStartsOn: 0 })
    const end = endOfWeek(events.currentDate, { weekStartsOn: 0 })
    return `${format(start, 'M/d')} \u301c ${format(end, 'M/d')}`
  }
  return `${format(events.currentDate, 'yyyy')}\u5e74 ${format(events.currentDate, 'M')}\u6708`
})

function prev() {
  if (ui.viewMode === 'week') events.prevWeek()
  else events.prevMonth()
}

function next() {
  if (ui.viewMode === 'week') events.nextWeek()
  else events.nextMonth()
}

function goToday() {
  events.currentDate = new Date()
  events.fetchCurrent()
}
</script>