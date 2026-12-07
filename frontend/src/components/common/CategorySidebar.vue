<template>
  <aside class="w-52 border-r border-gray-200 p-4 flex flex-col gap-4 flex-shrink-0 bg-white">
    <div>
      <h3 class="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">カテゴリ</h3>
      <ul class="space-y-1">
        <!-- すべて -->
        <li
          class="flex items-center gap-2 text-sm cursor-pointer rounded-lg px-1.5 py-1 transition-colors"
          :class="events.filterCategoryId === null ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-gray-600 hover:bg-gray-50'"
          @click="events.setFilter(null)"
        >
          <span class="w-2.5 h-2.5 rounded-full flex-shrink-0 border border-gray-300" />
          <span class="flex-1">すべて</span>
        </li>

        <!-- カテゴリ一覧 -->
        <li
          v-for="cat in categories.categories"
          :key="cat.id"
          class="flex items-center gap-2 text-sm group cursor-pointer rounded-lg px-1.5 py-1 transition-colors"
          :class="events.filterCategoryId === cat.id ? 'bg-indigo-50 font-medium' : 'text-gray-700 hover:bg-gray-50'"
          @click="events.setFilter(events.filterCategoryId === cat.id ? null : cat.id)"
        >
          <span
            class="w-2.5 h-2.5 rounded-full flex-shrink-0"
            :style="{ backgroundColor: cat.color }"
          />
          <span class="flex-1 truncate" :style="events.filterCategoryId === cat.id ? { color: cat.color } : {}">
            {{ cat.name }}
          </span>
          <button
            @click.stop="categories.remove(cat.id)"
            class="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 text-xs transition-opacity"
            title="削除"
          >
            ✕
          </button>
        </li>

        <li v-if="categories.categories.length === 0" class="text-xs text-gray-400 px-1.5">
          カテゴリなし
        </li>
      </ul>
    </div>

    <form @submit.prevent="addCategory" class="space-y-2 mt-auto">
      <input
        v-model="newName"
        placeholder="カテゴリ名"
        class="w-full border border-gray-200 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
      />
      <div class="flex gap-2 items-center">
        <input
          v-model="newColor"
          type="color"
          class="w-6 h-6 rounded cursor-pointer border border-gray-200 p-0"
        />
        <button
          type="submit"
          class="flex-1 text-xs bg-gray-100 hover:bg-gray-200 rounded px-2 py-1 transition-colors"
        >
          追加
        </button>
      </div>
    </form>
  </aside>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useCategoriesStore } from '@/stores/categories'
import { useEventsStore } from '@/stores/events'

const categories = useCategoriesStore()
const events = useEventsStore()
const newName = ref('')
const newColor = ref('#6366f1')

async function addCategory() {
  if (!newName.value.trim()) return
  await categories.create(newName.value.trim(), newColor.value)
  newName.value = ''
}
</script>
