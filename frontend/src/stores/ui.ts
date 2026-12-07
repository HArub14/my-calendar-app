import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Event } from '@/types'

export const useUIStore = defineStore('ui', () => {
  const modalOpen = ref(false)
  const editingEvent = ref<Event | null>(null)
  const selectedDate = ref<Date | null>(null)
  const viewMode = ref<'month' | 'week'>('month')

  function openCreate(date?: Date) {
    editingEvent.value = null
    selectedDate.value = date ?? new Date()
    modalOpen.value = true
  }

  function openEdit(event: Event) {
    editingEvent.value = event
    selectedDate.value = null
    modalOpen.value = true
  }

  function closeModal() {
    modalOpen.value = false
    editingEvent.value = null
    selectedDate.value = null
  }

  return { modalOpen, editingEvent, selectedDate, viewMode, openCreate, openEdit, closeModal }
})