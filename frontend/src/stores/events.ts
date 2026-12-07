import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { eventsApi } from '@/api/events'
import type { Event, EventCreate, EventUpdate } from '@/types'
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, addMonths, subMonths, addWeeks, subWeeks } from 'date-fns'

export const useEventsStore = defineStore('events', () => {
  const events = ref<Event[]>([])
  const currentDate = ref(new Date())
  const filterCategoryId = ref<number | null>(null)
  const searchQuery = ref('')

  const filteredEvents = computed(() => {
    let result = events.value
    if (filterCategoryId.value !== null)
      result = result.filter(e => e.category?.id === filterCategoryId.value)
    if (searchQuery.value.trim())
      result = result.filter(e =>
        e.title.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
        (e.description ?? '').toLowerCase().includes(searchQuery.value.toLowerCase()),
      )
    return result
  })

  function viewStart(): Date {
    return startOfWeek(startOfMonth(currentDate.value), { weekStartsOn: 0 })
  }

  function viewEnd(): Date {
    return endOfWeek(endOfMonth(currentDate.value), { weekStartsOn: 0 })
  }

  async function fetchCurrent() {
    const { data } = await eventsApi.list(viewStart().toISOString(), viewEnd().toISOString())
    events.value = data
  }

  async function prevMonth() {
    currentDate.value = subMonths(currentDate.value, 1)
    await fetchCurrent()
  }

  async function nextMonth() {
    currentDate.value = addMonths(currentDate.value, 1)
    await fetchCurrent()
  }

  async function prevWeek() {
    currentDate.value = subWeeks(currentDate.value, 1)
    await fetchCurrent()
  }

  async function nextWeek() {
    currentDate.value = addWeeks(currentDate.value, 1)
    await fetchCurrent()
  }

  async function create(data: EventCreate): Promise<Event> {
    const { data: event } = await eventsApi.create(data)
    events.value.push(event)
    return event
  }

  async function update(id: number, data: EventUpdate): Promise<Event> {
    const { data: event } = await eventsApi.update(id, data)
    const idx = events.value.findIndex(e => e.id === id)
    if (idx !== -1) events.value[idx] = event
    return event
  }

  async function remove(id: number) {
    await eventsApi.delete(id)
    events.value = events.value.filter(e => e.id !== id)
  }

  function setFilter(categoryId: number | null) {
    filterCategoryId.value = categoryId
  }

  function setSearch(query: string) {
    searchQuery.value = query
  }

  return {
    events,
    filteredEvents,
    filterCategoryId,
    searchQuery,
    currentDate,
    fetchCurrent,
    prevMonth,
    nextMonth,
    prevWeek,
    nextWeek,
    create,
    update,
    remove,
    setFilter,
    setSearch,
  }
})