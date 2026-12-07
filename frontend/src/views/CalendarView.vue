<template>
  <div class="flex h-screen bg-white overflow-hidden">
    <CategorySidebar />
    <div class="flex-1 flex flex-col min-w-0">
      <AppHeader />
      <CalendarWeekView v-if="ui.viewMode === 'week'" />
      <CalendarMonthView v-else />
    </div>
    <EventModal v-if="ui.modalOpen" />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import AppHeader from '@/components/common/AppHeader.vue'
import CategorySidebar from '@/components/common/CategorySidebar.vue'
import CalendarMonthView from '@/components/calendar/CalendarMonthView.vue'
import CalendarWeekView from '@/components/calendar/CalendarWeekView.vue'
import EventModal from '@/components/event/EventModal.vue'
import { useEventsStore } from '@/stores/events'
import { useCategoriesStore } from '@/stores/categories'
import { useUIStore } from '@/stores/ui'

const events = useEventsStore()
const categories = useCategoriesStore()
const ui = useUIStore()

onMounted(async () => {
  await Promise.all([events.fetchCurrent(), categories.fetchAll()])
})
</script>