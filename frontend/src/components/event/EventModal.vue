<template>
  <Teleport to="body">
    <div
      class="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
      @click.self="ui.closeModal()"
    >
      <div class="bg-white rounded-xl shadow-xl w-full max-w-md p-6 mx-4">
        <div class="flex items-center justify-between mb-5">
          <h2 class="text-base font-semibold text-gray-900">
            {{ isEditing ? 'イベントを編集' : 'イベントを作成' }}
          </h2>
          <button @click="ui.closeModal()" class="text-gray-400 hover:text-gray-600 text-lg leading-none">
            ✕
          </button>
        </div>

        <form @submit.prevent="submit" class="space-y-4">
          <input
            v-model="form.title"
            placeholder="タイトルを追加"
            required
            class="w-full border-b-2 border-gray-200 pb-2 text-base font-medium focus:outline-none focus:border-indigo-500 transition-colors"
          />

          <div class="flex gap-3">
            <div class="flex-1">
              <label class="block text-xs text-gray-500 mb-1">開始</label>
              <input
                v-model="form.start_at"
                type="datetime-local"
                required
                class="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div class="flex-1">
              <label class="block text-xs text-gray-500 mb-1">終了</label>
              <input
                v-model="form.end_at"
                type="datetime-local"
                required
                class="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <label class="flex items-center gap-2 text-sm text-gray-700">
            <input v-model="form.all_day" type="checkbox" class="rounded accent-indigo-600" />
            終日
          </label>

          <select
            v-model="form.category_id"
            class="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option :value="undefined">カテゴリなし</option>
            <option v-for="cat in categories.categories" :key="cat.id" :value="cat.id">
              {{ cat.name }}
            </option>
          </select>

          <input
            v-model="form.location"
            placeholder="場所"
            class="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />

          <textarea
            v-model="form.description"
            placeholder="メモ"
            rows="2"
            class="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
          />

          <div class="flex gap-2 justify-end pt-1">
            <button
              v-if="isEditing"
              type="button"
              @click="deleteEvent"
              :disabled="loading"
              class="px-3 py-1.5 text-sm text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
            >
              削除
            </button>
            <button
              type="button"
              @click="ui.closeModal()"
              class="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              キャンセル
            </button>
            <button
              type="submit"
              :disabled="loading"
              class="px-4 py-1.5 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
              {{ loading ? '...' : (isEditing ? '保存' : '作成') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { format, addHours } from 'date-fns'
import { useUIStore } from '@/stores/ui'
import { useEventsStore } from '@/stores/events'
import { useCategoriesStore } from '@/stores/categories'
import { toLocalDatetimeInput } from '@/utils/date'

const ui = useUIStore()
const events = useEventsStore()
const categories = useCategoriesStore()
const loading = ref(false)
const isEditing = computed(() => !!ui.editingEvent)

const form = ref({
  title: '',
  description: '',
  start_at: '',
  end_at: '',
  all_day: false,
  location: '',
  category_id: undefined as number | undefined,
})

onMounted(() => {
  if (ui.editingEvent) {
    const e = ui.editingEvent
    form.value = {
      title: e.title,
      description: e.description ?? '',
      start_at: toLocalDatetimeInput(e.start_at),
      end_at: toLocalDatetimeInput(e.end_at),
      all_day: e.all_day,
      location: e.location ?? '',
      category_id: e.category?.id,
    }
  } else if (ui.selectedDate) {
    const start = new Date(ui.selectedDate)
    start.setHours(9, 0, 0, 0)
    const end = addHours(start, 1)
    form.value = {
      title: '',
      description: '',
      start_at: format(start, "yyyy-MM-dd'T'HH:mm"),
      end_at: format(end, "yyyy-MM-dd'T'HH:mm"),
      all_day: false,
      location: '',
      category_id: undefined,
    }
  }
})

async function submit() {
  loading.value = true
  try {
    const payload = {
      title: form.value.title,
      description: form.value.description || undefined,
      start_at: new Date(form.value.start_at).toISOString(),
      end_at: new Date(form.value.end_at).toISOString(),
      all_day: form.value.all_day,
      location: form.value.location || undefined,
      category_id: form.value.category_id,
    }
    if (isEditing.value && ui.editingEvent) {
      await events.update(ui.editingEvent.id, payload)
    } else {
      await events.create(payload)
    }
    ui.closeModal()
  } finally {
    loading.value = false
  }
}

async function deleteEvent() {
  if (!ui.editingEvent) return
  loading.value = true
  try {
    await events.remove(ui.editingEvent.id)
    ui.closeModal()
  } finally {
    loading.value = false
  }
}
</script>
