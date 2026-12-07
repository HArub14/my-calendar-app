import { defineStore } from 'pinia'
import { ref } from 'vue'
import { categoriesApi } from '@/api/categories'
import type { Category } from '@/types'

export const useCategoriesStore = defineStore('categories', () => {
  const categories = ref<Category[]>([])

  async function fetchAll() {
    const { data } = await categoriesApi.list()
    categories.value = data
  }

  async function create(name: string, color: string) {
    const { data } = await categoriesApi.create(name, color)
    categories.value.push(data)
  }

  async function update(id: number, patch: { name?: string; color?: string }) {
    const { data } = await categoriesApi.update(id, patch)
    const idx = categories.value.findIndex(c => c.id === id)
    if (idx !== -1) categories.value[idx] = data
  }

  async function remove(id: number) {
    await categoriesApi.delete(id)
    categories.value = categories.value.filter(c => c.id !== id)
  }

  return { categories, fetchAll, create, update, remove }
})
